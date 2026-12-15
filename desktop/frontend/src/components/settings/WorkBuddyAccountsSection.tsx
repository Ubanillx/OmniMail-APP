import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { ProviderIcon } from "../common/ProviderIcon";

export function WorkBuddyAccountsSection() {
  const { workspace, workBuddyStore } = useApp();
  const { t } = useI18n();

  if (workBuddyStore.accounts.length === 0) {
    return null;
  }

  return (
    <>
      {workBuddyStore.accounts.map((acc) => (
        <div key={acc.accountId} className="settings-card">
          <div className="row-between">
            <div className="row" style={{ gap: 12 }}>
              <ProviderIcon provider="workbuddy" size={30} />
              <div>
                <div className="row" style={{ gap: 6 }}>
                  <strong style={{ fontSize: 14 }}>
                    {acc.accountName || t("workbuddy.providerName")}
                  </strong>
                  <Badge variant="accent">
                    {t("workbuddy.addModalCardBadge")}
                  </Badge>
                </div>
                <div className="text-xs text-muted">
                  {t("workbuddy.settingsCardSub", { email: acc.email })}
                </div>
              </div>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  workspace.setOverlay({ type: "none" });
                  workBuddyStore.selectAccount(acc.accountId);
                }}
              >
                {t("workbuddy.openViewBtn")}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  void workBuddyStore.disconnectAccount(acc.accountId)
                }
              >
                {t("workbuddy.disconnectBtn")}
              </Button>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
