package search

import (
	"database/sql"
	"strings"
)

func folderCountsSQL(accountFilter string) string {
	return `SELECT account_id, folder, SUM(total), SUM(is_unread*total), SUM(is_starred*total)
        FROM mail_folder_counts` + accountFilter + ` GROUP BY account_id, folder`
}

// 普通列表的筛选条件只涉及计数表里的账户、文件夹、未读和星标。
func messageCountSQL(q MailSearchQuery, where string) string {
	if strings.TrimSpace(q.Keyword) == "" && q.From == "" && q.To == "" && q.DateFrom <= 0 && q.DateTo <= 0 && len(q.LabelIDs) == 0 &&
		q.Tab != "attachments" && (q.HasAttachment == nil || !*q.HasAttachment) {
		return "SELECT coalesce(sum(m.total),0) FROM mail_folder_counts m" + where
	}
	return "SELECT COUNT(*) FROM messages m" + where
}

// GetFolderCounts 只统计文件夹，供同步事件和系统角标使用。
func GetFolderCounts(db *sql.DB, accountID string) (FolderCounts, error) {
	out := FolderCounts{Counts: make(map[string]int), Totals: make(map[string]int), Labels: make(map[string]int)}
	accID := strings.TrimSpace(accountID)
	accFilter, args := "", []any(nil)
	if accID != "" {
		accFilter, args = " WHERE account_id = ?", []any{accID}
	}
	rows, err := db.Query(folderCountsSQL(accFilter), args...)
	if err != nil {
		return out, err
	}
	var starred int
	for rows.Next() {
		var account, f string
		var tot, unread, star int
		if err := rows.Scan(&account, &f, &tot, &unread, &star); err != nil {
			rows.Close()
			return out, err
		}
		out.Totals[f] += tot
		switch f {
		case "drafts", "outbox", "scheduled", "snoozed":
			out.Counts[f] += tot
		default:
			out.Counts[f] += unread
		}
		if f != "trash" && f != "spam" {
			starred += star
		}
	}
	_ = rows.Close()
	if err := rows.Err(); err != nil {
		return out, err
	}
	out.Counts["starred"], out.Totals["starred"] = starred, starred

	var localDrafts int
	_ = db.QueryRow(`SELECT COUNT(1) FROM drafts`+accFilter, args...).Scan(&localDrafts)
	if localDrafts > out.Counts["drafts"] {
		out.Counts["drafts"] = localDrafts
	}
	return out, nil
}
