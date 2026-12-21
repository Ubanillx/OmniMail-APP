import { useI18n } from "../../../i18n";
import { useApp } from "../../../state/AppContext";
import { Button } from "../../ui/button";
import { Icon } from "../../common/Icon";
import { SettingDescription } from "../SettingDescription";
import type { McpSettingsSection } from "../settingsTopics";

export function QuickConnectHelp({
  onNavigate,
}: {
  onNavigate: (id: McpSettingsSection) => void;
}) {
  const { t } = useI18n();
  const { mcpStore } = useApp();
  return (
    <section className="settings-card">
      <div className="settings-row">
        <SettingDescription
          heading={t("mcp.otherSetup")}
          desc={t("mcp.otherSetupHint")}
        />
        <div className="settings-actions">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => mcpStore.setKeyModalMode({ open: true })}
          >
            <Icon name="plus" size={15} />
            {t("codexUi.createMcpKey")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              mcpStore.setKeyModalMode({ open: true, transport: "api" })
            }
          >
            <Icon name="plus" size={15} />
            {t("codexUi.createApiKey")}
          </Button>
        </div>
      </div>
      <div className="settings-row">
        <span className="text-xs text-muted">{t("mcp.privacyNote")}</span>
        <Button variant="ghost" size="sm" onClick={() => onNavigate("service")}>
          {t("mcp.manageService")}
          <Icon name="arrowRight" size={14} />
        </Button>
      </div>
    </section>
  );
}
