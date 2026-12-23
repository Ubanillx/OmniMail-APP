package outbox

import (
	"context"
	"database/sql"
	"encoding/json"
	"strings"
	"time"

	"omnimail/internal/accounts"
	"omnimail/internal/apperr"
	"omnimail/internal/mailproto"
	"omnimail/internal/profilemgr"
	"omnimail/internal/security"
)

type dueJobRow struct {
	id, accountID, draftID, msgID, rfcID, envJSON, rawSHA, state string
	retryCount, maxRetries                                       int
}

func ListJobs(db *sql.DB, filter string) ([]OutboxJobDTO, error) {
	f := strings.ToLower(strings.TrimSpace(filter))
	where := "state IN ('undo_pending', 'sending', 'failed', 'failed_retry')"
	if f == "scheduled" {
		where = "state = 'scheduled'"
	} else if f == "all" {
		where = "state != 'canceled'"
	}
	rows, err := db.Query(`
		SELECT id, account_id, draft_id, message_id, rfc_message_id, envelope_json,
		       state, not_before_at, retry_count, max_retries, last_error, created_at, updated_at
		FROM outbox_jobs
		WHERE ` + where + `
		ORDER BY not_before_at ASC, created_at DESC LIMIT 200
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]OutboxJobDTO, 0)
	for rows.Next() {
		var j OutboxJobDTO
		var envJ string
		if err := rows.Scan(
			&j.ID, &j.AccountID, &j.DraftID, &j.MessageID, &j.RFCMessageID, &envJ,
			&j.State, &j.NotBeforeAt, &j.RetryCount, &j.MaxRetries, &j.LastError, &j.CreatedAt, &j.UpdatedAt,
		); err != nil {
			continue
		}
		var env EnvelopeMeta
		_ = json.Unmarshal([]byte(envJ), &env)
		j.Subject = env.Subject
		j.Recipients = strings.Join(env.EnvelopeRecipients, ", ")
		out = append(out, j)
	}
	return out, nil
}

func (s *Scheduler) processDueJobs(ctx context.Context, sess *profilemgr.Session) {
	if sess == nil || sess.DB == nil {
		return
	}
	// 串行化单次扫描与投递，避免异步触发与定时/测试调用抢占同一任务后提前穿透返回。
	s.deliverMu.Lock()
	defer s.deliverMu.Unlock()
	if ctx.Err() != nil {
		return
	}
	nowMs := time.Now().UnixMilli()
	rows, err := sess.DB.Query(`
		SELECT id, account_id, draft_id, message_id, rfc_message_id, envelope_json, raw_mime_sha256, state, retry_count, max_retries
		FROM outbox_jobs
		WHERE state IN ('undo_pending', 'scheduled', 'failed_retry') AND not_before_at <= ?
		ORDER BY not_before_at ASC LIMIT 10
	`, nowMs)
	if err != nil {
		return
	}
	var due []dueJobRow
	for rows.Next() {
		var r dueJobRow
		if rows.Scan(&r.id, &r.accountID, &r.draftID, &r.msgID, &r.rfcID, &r.envJSON, &r.rawSHA, &r.state, &r.retryCount, &r.maxRetries) == nil {
			due = append(due, r)
		}
	}
	_ = rows.Close()

	for _, job := range due {
		if ctx.Err() != nil {
			return
		}
		// 原子抢占状态为 sending，彻底消除与 UndoSend 的并发竞态
		res, uErr := sess.DB.Exec(`UPDATE outbox_jobs SET state='sending', updated_at=? WHERE id=? AND state=?`,
			time.Now().UnixMilli(), job.id, job.state)
		if uErr != nil {
			continue
		}
		if n, _ := res.RowsAffected(); n == 0 {
			continue
		}
		s.deliverSingleJob(ctx, sess, job)
	}
}

func (s *Scheduler) deliverSingleJob(ctx context.Context, sess *profilemgr.Session, job dueJobRow) {
	start := time.Now()
	progress := s.startSending(job.id)
	defer progress.finish()
	accDTO, err := accounts.GetByID(sess.DB, nil, job.accountID)
	if err != nil {
		s.markJobFailed(sess.DB, job, isPermanentSendError(err), apperr.MessageOf(err, humanizeSendError(security.RedactSensitive(err.Error()))), 0, false)
		return
	}
	if accDTO.SendMode == accounts.SendReceiveOnly {
		s.markJobFailed(sess.DB, job, true, accounts.ReceiveOnlyError().Error(), 0, false)
		return
	}
	rawBytes, err := sess.Blobs.GetRawEML(job.rawSHA)
	if err != nil {
		s.markJobFailed(sess.DB, job, true, "无法读取待发送的邮件内容", 0, false)
		return
	}
	var env EnvelopeMeta
	_ = json.Unmarshal([]byte(job.envJSON), &env)

	s.mu.Lock()
	override := s.transportOverride
	sentHook := s.onMessageSent
	s.mu.Unlock()

	sendCtx, cancel := context.WithTimeout(ctx, 60*time.Second)
	defer cancel()
	sendCtx, err = accounts.ContextWithProxy(sendCtx, sess.DB, job.accountID)
	if err != nil {
		s.markJobFailed(sess.DB, job, false, apperr.MessageOf(err, humanizeSendError(security.RedactSensitive(err.Error()))), 0, apperr.CodeOf(err) == apperr.CodeProxyUnreachable)
		return
	}
	var ep mailproto.EndpointConfig
	var sendErr error
	var jmapSentID string
	transport := "SMTP"
	if accDTO.SendMode == accounts.SendGraph {
		transport = "Microsoft Graph"
		sendErr = s.deliverGraph(sendCtx, sess, job.accountID, rawBytes, env.BccAddrs)
	} else if accDTO.SendMode == accounts.SendJMAP {
		transport = "JMAP Submission"
		jmapSentID, sendErr = deliverJMAP(sendCtx, sess, accDTO, env, rawBytes)
	} else if accDTO.SendMode == accounts.SendGmailAPI {
		transport = "Gmail HTTPS API"
		sendErr = s.deliverGmailAPI(sendCtx, sess, job.accountID, rawBytes, env.BccAddrs)
	} else {
		ep, _, sendErr = accounts.ResolveEndpointConfig(sendCtx, sess.DB, sess.Vault, s.tm, job.accountID)
		if sendErr == nil {
			if override != nil {
				sendErr = override(sendCtx, ep, env.FromEmail, env.EnvelopeRecipients, rawBytes)
			} else if ep.Provider == "gmail" {
				transport, sendErr = s.deliverGmailSMTP(sendCtx, sess, job, ep, env, rawBytes, progress)
			} else {
				sendErr = sendViaSMTP(sendCtx, ep, env.FromEmail, env.EnvelopeRecipients, rawBytes, progress)
			}
		}
	}

	durMs := time.Since(start).Milliseconds()
	if sendErr != nil {
		redacted := apperr.MessageOf(sendErr, humanizeSendError(security.RedactSensitive(sendErr.Error())))
		waitForProxy := apperr.CodeOf(sendErr) == apperr.CodeProxyUnreachable
		s.markJobFailed(sess.DB, job, isPermanentSendError(sendErr), redacted, durMs, waitForProxy)
		return
	}

	progress.emit("sent")
	nowMs := time.Now().UnixMilli()
	if err = markDelivered(sess.DB, job, nowMs); err != nil {
		// 远端已经接受。只修复本地状态，避免再次投递。
		const msg = "邮件已发出，本地已发送副本更新失败"
		_, _ = sess.DB.Exec(`UPDATE outbox_jobs SET state='sent',last_error=?,updated_at=? WHERE id=?`, msg, nowMs, job.id)
		recordSendLog(sess.DB, job.accountID, "ERROR", msg, err.Error(), durMs)
		s.emitOutboxAndDelta(sess.DB, job.accountID, job.id, "sent", nowMs, msg)
		return
	}
	if jmapSentID != "" {
		mergeJMAPSentMirror(sess.DB, job, jmapSentID)
	}
	if job.draftID != "" {
		_ = DeleteDraft(sess.DB, job.draftID)
	}
	recordSendLog(sess.DB, job.accountID, "INFO", transport+" 已发送邮件", "", durMs)
	if sentHook != nil {
		sentHook(sess.DB, job.accountID, env.ToAddrs, env.CcAddrs)
	}
	s.emitOutboxAndDelta(sess.DB, job.accountID, job.id, "sent", nowMs, "")

	preset := mailproto.PresetByID(accDTO.Provider)
	if accDTO.SendMode == accounts.SendSMTP && override == nil && !preset.AutoAppendsSent {
		go appendToRemoteSent(sess.Ctx, sess.DB, ep, rawBytes)
	}
}
