package services

import (
	"context"
	"errors"
	"sync"
	"time"

	"omnimail/internal/accounts"
	"omnimail/internal/config"
	"omnimail/internal/contacts/enterprise"
	"omnimail/internal/profilemgr"
)

const (
	directoryInterval      = time.Hour
	directoryCheckInterval = 5 * time.Minute
)

type directoryKey struct {
	session   *profilemgr.Session
	accountID string
}

type directoryJob struct {
	done       chan struct{}
	err        error
	retryAfter time.Time
	revision   int64
	createdAt  int64
}

type directorySync struct {
	mu      sync.Mutex
	active  *profilemgr.Session
	jobs    map[directoryKey]*directoryJob
	pending *directoryPreview
	fetch   func(context.Context, enterprise.Mailbox) (enterprise.Snapshot, error)
}

func (s *AccountService) refreshDirectory(sess *profilemgr.Session, id string) {
	if s.directory != nil {
		go s.directory.refresh(sess, id, true)
	}
}

func AttachDirectorySync(contacts *ContactService, mail *AccountService) {
	contacts.tokenMgr = mail.tokenMgr
	contacts.attachContactSync(mail)
	mail.directory = &contacts.directory
	contacts.mgr.RegisterHook(&contacts.directory)
}

func (d *directorySync) OnSessionOpened(sess *profilemgr.Session) {
	d.mu.Lock()
	defer d.mu.Unlock()
	if d.active == sess || sess.Ctx.Err() != nil {
		return
	}
	d.active = sess
	go func() {
		ticker := time.NewTicker(directoryCheckInterval)
		defer ticker.Stop()
		for {
			d.checkDue(sess)
			select {
			case <-sess.Ctx.Done():
				return
			case <-ticker.C:
			}
		}
	}()
}

func (d *directorySync) checkDue(sess *profilemgr.Session) {
	ids, err := enterprise.SyncMailboxIDs(sess.Ctx, sess.DB)
	if err != nil {
		return
	}
	for _, id := range ids {
		if sess.Ctx.Err() != nil {
			return
		}
		_ = d.refresh(sess, id, false)
	}
}

func (d *directorySync) OnSessionClosing(sess *profilemgr.Session) {
	d.mu.Lock()
	defer d.mu.Unlock()
	if d.active == sess {
		d.active = nil
	}
	if d.pending != nil && d.pending.session == sess {
		d.clearPreview()
	}
	for key := range d.jobs {
		if key.session == sess {
			delete(d.jobs, key)
		}
	}
}

func (*directorySync) OnSettingsChanged(*profilemgr.Session, config.AppSettings) {}

// 同一空间和邮箱的同一版本只请求一次。强制刷新可以跳过新鲜度和失败退避。
func (d *directorySync) refresh(sess *profilemgr.Session, id string, force bool) error {
	box, err := enterprise.LookupMailbox(sess.Ctx, sess.DB, id)
	if sess.Ctx.Err() != nil {
		return enterprise.ErrChanged
	}
	if err != nil {
		return err
	}
	if box.SourceURL == "" {
		return enterprise.ErrDirectoryDisabled
	}
	key := directoryKey{sess, id}
	d.mu.Lock()
	if job := d.jobs[key]; job != nil && job.revision == box.Revision && job.createdAt == box.CreatedAt {
		if job.retryAfter.IsZero() || (!force && time.Now().Before(job.retryAfter)) {
			d.mu.Unlock()
			select {
			case <-job.done:
				return job.err
			case <-sess.Ctx.Done():
				return enterprise.ErrChanged
			}
		}
	}
	age := time.Since(time.UnixMilli(box.UpdatedAt))
	if !force && age >= 0 && age < directoryInterval {
		d.mu.Unlock()
		return nil
	}
	job := &directoryJob{done: make(chan struct{}), revision: box.Revision, createdAt: box.CreatedAt}
	d.jobs[key] = job
	d.mu.Unlock()

	data, err := d.download(sess, box)
	if err == nil {
		err = enterprise.Replace(sess.Ctx, sess.DB, box, data)
	}
	d.mu.Lock()
	defer d.mu.Unlock()
	if sess.Ctx.Err() != nil {
		err = enterprise.ErrChanged
	}
	job.err = err
	if d.jobs[key] == job {
		if err == nil || errors.Is(err, enterprise.ErrChanged) {
			delete(d.jobs, key)
		} else {
			job.retryAfter = time.Now().Add(directoryCheckInterval)
		}
	}
	close(job.done)
	return err
}

func (d *directorySync) download(sess *profilemgr.Session, box enterprise.Mailbox) (enterprise.Snapshot, error) {
	ctx, cancel := context.WithTimeout(sess.Ctx, 40*time.Second)
	defer cancel()
	ctx, err := accounts.ContextWithProxy(ctx, sess.DB, box.ID)
	if err != nil {
		return enterprise.Snapshot{}, enterprise.ErrSource
	}
	data, err := d.fetch(ctx, box)
	if sess.Ctx.Err() != nil {
		return enterprise.Snapshot{}, enterprise.ErrChanged
	}
	if ctx.Err() != nil {
		return enterprise.Snapshot{}, enterprise.ErrSource
	}
	return data, err
}
