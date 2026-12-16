import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { ProviderIcon } from "../common/ProviderIcon";

export function MuseAccountsSection() {
  const { workspace, museStore } = useApp();
  const { t } = useI18n();
  if (!museStore.status.bound || !museStore.status.verifiedEmail) return null;

  return (
    <div className="settings-card">
      <div className="row-between">
        <div className="row" style={{ gap: 12 }}>
          <ProviderIcon provider="muse" size={30} />
          <div>
            <div className="row" style={{ gap: 6 }}>
              <strong style={{ fontSize: 14 }}>
                {museStore.status.accountName || t("muse.settingsCardTitle")}
              </strong>
              <Badge variant="accent">{t("muse.addModalCardBadge")}</Badge>
            </div>
            <div className="text-xs text-muted">
              {t("muse.settingsCardSub", {
                email: museStore.status.verifiedEmail,
              })}
            </div>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              workspace.setOverlay({ type: "none" });
              workspace.setScreen("muse");
            }}
          >
            {t("muse.openViewBtn")}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void museStore.disconnect()}
          >
            {t("muse.disconnectBtn")}
          </Button>
        </div>
      </div>
    </div>
  );
}
