package search

import (
	"context"
	"database/sql"
	"fmt"
	"strconv"
	"strings"
)

// 首屏可在取页时统计总数。只需要下一页游标的工具无需再扫描整座邮箱。
func messagePage(ctx context.Context, db *sql.DB, q MailSearchQuery, whereSQL string, args []any, blockRemoteImages, countWithPage bool) (MessageListPage, error) {
	var total int
	selectCols := "m.id, m.received_at"
	if countWithPage {
		selectCols += ", COUNT(*) OVER()"
	}
	if parts := strings.SplitN(strings.TrimSpace(q.Cursor), ":", 2); len(parts) == 2 {
		if curTs, err := strconv.ParseInt(parts[0], 10, 64); err == nil {
			curClause := "(m.received_at, m.id) < (?, ?)"
			if whereSQL == "" {
				whereSQL = " WHERE " + curClause
			} else {
				whereSQL += " AND " + curClause
			}
			args = append(args, curTs, parts[1])
		}
	}

	limit := q.Limit
	if limit <= 0 {
		limit = 50
	} else if limit > 200 {
		limit = 200
	}
	rows, err := db.QueryContext(ctx, `SELECT `+selectCols+` FROM messages m`+whereSQL+` ORDER BY m.received_at DESC, m.id DESC LIMIT ?`, append(args, limit+1)...)
	if err != nil {
		return MessageListPage{}, err
	}
	defer rows.Close()
	var ids []string
	var lastTs int64
	var lastID string
	for rows.Next() {
		var id string
		var ts int64
		dest := []any{&id, &ts}
		if countWithPage {
			dest = append(dest, &total)
		}
		if err := rows.Scan(dest...); err != nil {
			return MessageListPage{}, err
		}
		ids = append(ids, id)
		if len(ids) <= limit {
			lastTs, lastID = ts, id
		}
	}
	if err := rows.Err(); err != nil {
		return MessageListPage{}, err
	}
	_ = rows.Close()

	nextCursor := ""
	if len(ids) > limit {
		ids = ids[:limit]
		nextCursor = fmt.Sprintf("%d:%s", lastTs, lastID)
	}
	items, err := loadMessageListItems(db, ids, blockRemoteImages)
	if err != nil {
		return MessageListPage{}, err
	}
	return MessageListPage{Items: items, NextCursor: nextCursor, TotalCount: total}, nil
}
