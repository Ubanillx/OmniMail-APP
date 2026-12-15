import { Button } from "../ui/button";
import { useI18n } from "../../i18n";

export function RemoveAccountCard({ onRemove }: { onRemove: () => void }) {
  const { t } = useI18n();
  return (
    <div className="settings-card">
      <div className="row-between">
        <div>
          <strong style={{ fontSize: 13, color: "var(--status-danger)" }}>
            {t("settings.removeAccountTitle")}
          </strong>
          <div className="text-xs text-muted">
            {t("settings.removeAccountDesc")}
          </div>
        </div>
        <Button variant="destructive" size="sm" onClick={onRemove}>
          {t("settings.removeAccountBtn")}
        </Button>
      </div>
    </div>
  );
}
