package storage

import (
	"strings"
	"testing"
)

const testInsertMessage = `INSERT INTO messages(id,account_id,thread_id,folder,sent_at,received_at)
	VALUES('m1','a','t','inbox',1,1)`

func TestAutomationSchemaRepairRestoresMailIngest(t *testing.T) {
	dir := t.TempDir()
	db, err := OpenProfileDB(dir)
	if err != nil {
		t.Fatal(err)
	}
	rows, err := db.Query(`SELECT name FROM sqlite_master WHERE type='trigger' AND instr(sql,'automation_specs')>0 AND instr(sql,'dirty')>0`)
	if err != nil {
		t.Fatal(err)
	}
	var triggers []string
	for rows.Next() {
		var name string
		if err := rows.Scan(&name); err != nil {
			t.Fatal(err)
		}
		triggers = append(triggers, name)
	}
	rows.Close()
	for _, name := range triggers {
		if _, err := db.Exec(`DROP TRIGGER "` + name + `"`); err != nil {
			t.Fatal(err)
		}
	}
	for _, stmt := range []string{
		`DROP TABLE automation_drafts`,
		`DROP TABLE automation_sent_files`,
		`DROP TABLE automation_rule_hits`,
		`DROP TRIGGER IF EXISTS automation_record_hit`,
		`ALTER TABLE automation_specs DROP COLUMN dirty`,
		`CREATE TRIGGER automation_threshold_messages_insert AFTER INSERT ON messages
		 WHEN EXISTS (SELECT 1 FROM automation_specs WHERE event='threshold' AND dirty=0)
		 BEGIN UPDATE automation_specs SET dirty=1 WHERE event='threshold' AND dirty=0; END`,
		`DELETE FROM schema_migrations WHERE version=?`,
		`INSERT INTO accounts(id,name,short_tag,email,provider,provider_label,auth_mode,imap_host,imap_port,
		 imap_security,smtp_host,smtp_port,smtp_security,created_at) VALUES ('a','A','A','a@example.test',
		 'imap','IMAP','password','example.test',993,'SSL/TLS','example.test',465,'SSL/TLS',1)`,
		`INSERT INTO threads(id,account_id,subject,last_msg_at) VALUES ('t','a','同步测试',1)`,
	} {
		if stmt == `DELETE FROM schema_migrations WHERE version=?` {
			if _, err := db.Exec(stmt, automationSchemaRepairVersion); err != nil {
				t.Fatal(err)
			}
			continue
		}
		if _, err := db.Exec(stmt); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := db.Exec(testInsertMessage); err == nil || !strings.Contains(err.Error(), "no such column: dirty") {
		t.Fatalf("预期复现缺列错误，实际: %v", err)
	}
	if err := CheckpointAndClose(db); err != nil {
		t.Fatal(err)
	}

	db, err = OpenProfileDB(dir)
	if err != nil {
		t.Fatal(err)
	}
	defer CheckpointAndClose(db)
	if !hasMigrationVersion(db, automationSchemaRepairVersion) {
		t.Fatal("缺少 v44 迁移记录")
	}
	if !legacyHasColumn(t, db, "automation_specs", "dirty") {
		t.Fatal("automation_specs 缺少 dirty 列")
	}
	for _, table := range []string{"automation_drafts", "automation_sent_files", "automation_rule_hits"} {
		if !legacyTableExists(t, db, table) {
			t.Fatalf("缺少表 %s", table)
		}
	}
	if _, err := db.Exec(testInsertMessage); err != nil {
		t.Fatalf("修复后邮件入库仍失败: %v", err)
	}
	if _, err := db.Exec(`INSERT INTO agent_automations(id,name,prompt,cadence,local_time,local_date,weekday,account_id,sender,subject,enabled,revision,next_at,updated_at)
		VALUES('g','测试','提醒','mail','','',0,'','','',1,1,0,1);
		INSERT INTO automation_specs(task_id,event,spec,start_at,dirty) VALUES('g','threshold','{}',1,0)`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`INSERT INTO messages(id,account_id,thread_id,folder,sent_at,received_at)
		VALUES('m2','a','t','inbox',2,2)`); err != nil {
		t.Fatalf("阈值触发器执行失败: %v", err)
	}
	var dirty int
	if err := db.QueryRow(`SELECT dirty FROM automation_specs WHERE task_id='g'`).Scan(&dirty); err != nil || dirty != 1 {
		t.Fatalf("阈值任务未标记重算：%d %v", dirty, err)
	}
	assertIntegrity(t, db)
}
