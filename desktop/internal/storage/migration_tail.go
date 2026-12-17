package storage

import "database/sql"

func runTailMigrations(db *sql.DB) error {
	tailMigrations := []struct {
		ver int
		fn  func(*sql.DB) error
	}{
		{accountProxyMigrationVersion, migrateAccountProxy},
		{calendarHubMigrationVersion, migrateCalendarHubAfterProxy},
		{agentHarnessMigrationVersion, migrateAgentHarness},
		{accountSizeCoverMigrationVersion, migrateAccountSizeCoverIndexes},
		{mailImportMigrationVersion, migrateMailImportIndexes},
		{signatureHTMLMigrationVersion, migrateAccountSignatureHTML},
		{calendarTodoVersion, migrateCalendarTodo},
		{contactGroupsVersion, migrateContactGroups},
		{imapFoldersVersion, migrateIMAPFolders},
		{enterpriseDirectoryVersion, migrateEnterpriseDirectory},
		{inviteScheduleVersion, migrateInviteSchedule},
		{pstImportVersion, migratePSTImport},
		{enterpriseMembersAliasesVersion, migrateEnterpriseMembersAliases},
	}
	for _, m := range tailMigrations {
		if !hasMigrationVersion(db, m.ver) {
			if err := m.fn(db); err != nil {
				return err
			}
		}
	}
	return nil
}
