package services

import (
	"crypto/rand"
	"time"

	"omnimail/internal/contacts/enterprise"
	"omnimail/internal/profilemgr"
)

type DirectoryPreview struct {
	ID      string `json:"id"`
	Total   int    `json:"total"`
	Added   int    `json:"added"`
	Removed int    `json:"removed"`
}

type directoryPreview struct {
	id      string
	session *profilemgr.Session
	mailbox enterprise.Mailbox
	data    enterprise.Snapshot
	expires time.Time
	timer   *time.Timer
}

// 预览只返回人数。确认时使用后端保留的同一份名单，防止二次下载或前端回传篡改内容。
func (s *ContactService) PreviewEnterpriseDirectory(profileID, accountID, source string) (DirectoryPreview, error) {
	var result DirectoryPreview
	sess, box, err := s.directorySession(profileID, accountID)
	if err != nil {
		return result, err
	}
	box.SourceURL, err = enterprise.SourceURL(box.Email, source)
	if err != nil {
		return result, err
	}
	d := &s.directory
	data, err := d.download(sess, box)
	if err != nil {
		return result, err
	}
	current, err := cachedDirectory(sess, accountID)
	if err != nil || current.Revision != box.Revision {
		return result, enterprise.ErrChanged
	}
	prior := make(map[string]bool, len(current.Members))
	for _, member := range current.Members {
		prior[member.Email] = true
	}
	for _, member := range data.Members {
		if !prior[member.Email] {
			result.Added++
		}
		delete(prior, member.Email)
	}
	result.Removed = len(prior)
	result.Total = len(data.Members)
	result.ID = rand.Text()
	d.mu.Lock()
	defer d.mu.Unlock()
	if sess.Ctx.Err() != nil {
		return DirectoryPreview{}, enterprise.ErrChanged
	}
	d.clearPreview()
	p := &directoryPreview{id: result.ID, session: sess, mailbox: box, data: data, expires: time.Now().Add(2 * time.Minute)}
	d.pending = p
	p.timer = time.AfterFunc(time.Until(p.expires), func() {
		d.mu.Lock()
		defer d.mu.Unlock()
		if d.pending == p {
			d.pending = nil
		}
	})
	return result, nil
}

// 持有 d.mu 时调用。只在当前会话内保留最近一次预览。
func (d *directorySync) clearPreview() {
	if d.pending != nil {
		d.pending.timer.Stop()
		d.pending = nil
	}
}

func (s *ContactService) ConfirmEnterpriseDirectory(profileID, accountID, previewID string) (enterprise.Directory, error) {
	sess, box, err := s.directorySession(profileID, accountID)
	if err != nil {
		return enterprise.Directory{}, err
	}
	d := &s.directory
	d.mu.Lock()
	p := d.pending
	if p == nil || p.id != previewID || p.session != sess || p.mailbox.ID != accountID {
		d.mu.Unlock()
		return enterprise.Directory{}, enterprise.ErrChanged
	}
	d.clearPreview()
	d.mu.Unlock()
	if !time.Now().Before(p.expires) || box.Revision != p.mailbox.Revision || box.CreatedAt != p.mailbox.CreatedAt || box.Email != p.mailbox.Email {
		return enterprise.Directory{}, enterprise.ErrChanged
	}
	if err := enterprise.Replace(sess.Ctx, sess.DB, p.mailbox, p.data); err != nil {
		return enterprise.Directory{}, enterprise.ErrChanged
	}
	return cachedDirectory(sess, accountID)
}

func (s *ContactService) DisconnectEnterpriseDirectory(profileID, accountID string, revision int64) (enterprise.Directory, error) {
	sess, box, err := s.directorySession(profileID, accountID)
	if err != nil {
		return enterprise.Directory{}, err
	}
	if box.Revision != revision || enterprise.Disconnect(sess.Ctx, sess.DB, box) != nil {
		return enterprise.Directory{}, enterprise.ErrChanged
	}
	return cachedDirectory(sess, accountID)
}
