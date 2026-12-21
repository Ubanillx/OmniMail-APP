package storage

import (
	"database/sql"
	"time"
)

const previewSchemaRepairVersion = 45

// 预览版工作空间已登记后续版本号，却缺少或滞后于正式版的部分结构。
// 按各迁移的幂等建表逻辑补齐提醒、已回复、HTML 修复、索引与触发器。
func migratePreviewSchemaRepair(db *sql.DB) error {
	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if err := ensureMailWorkflowsSchema(tx); err != nil {
		return err
	}
	if err := ensureMailCountsSchema(tx); err != nil {
		return err
	}
	if err := ensureOmniRunsSchema(tx); err != nil {
		return err
	}
	if err := ensureAutomationSchema(tx); err != nil {
		return err
	}
	if _, err := tx.Exec(`INSERT OR IGNORE INTO schema_migrations(version,applied_at) VALUES(?,?)`,
		previewSchemaRepairVersion, time.Now().UnixMilli()); err != nil {
		return err
	}
	return tx.Commit()
}
