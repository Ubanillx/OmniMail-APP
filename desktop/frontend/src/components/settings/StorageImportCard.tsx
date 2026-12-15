import { Button } from "../ui/button";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { Icon } from "../common/Icon";

export function StorageImportCard({ accountId }: { accountId?: string }) {
  const { workspace } = useApp();
  const { t } = useI18n();

  return (
    <div className="settings-card">
      <div className="row-between" style={{ gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <strong style={{ fontSize: 14 }}>
            {t("mailImport.entryCardTitle")}
          </strong>
          <div className="text-xs text-muted">
            {t("mailImport.entryCardDesc")}
          </div>
        </div>
        <Button
          size="sm"
          style={{ flexShrink: 0 }}
          onClick={() =>
            workspace.setOverlay({
              type: "mail-import",
              accountId,
            })
          }
        >
          <Icon name="upload" size={14} />
          {accountId
            ? t("mailImport.entryAccountCardBtn")
            : t("mailImport.entryCardBtn")}
        </Button>
      </div>
    </div>
  );
}
