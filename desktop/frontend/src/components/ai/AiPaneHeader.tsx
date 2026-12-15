import { Button } from "../ui/button";
import { useI18n } from "../../i18n";
import { Icon } from "../common/Icon";
import { Tooltip } from "../common/Tooltip";

const hdrBtnStyle = { width: 26, height: 26 };

export function AiPaneHeader({
  isDrawer,
  resummarizeDisabled,
  onResummarize,
  onOpenSettings,
  onClose,
}: {
  isDrawer: boolean;
  resummarizeDisabled: boolean;
  onResummarize: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const resummarizeTip = t("ai.resummarizeTip");
  const settingsTip = t("ai.settingsTip");
  const closeTip = t("ai.closeSidebarTip");

  return (
    <div className="ai-header">
      <div className="ai-title" style={{ minWidth: 0 }}>
        <Icon name="sparkle" size={15} />
        <span className="truncate">Omni AI</span>
        {isDrawer && (
          <span className="ai-drawer-badge">{t("ai.drawerBadge")}</span>
        )}
      </div>
      <div className="row" style={{ gap: 4, flexShrink: 0 }}>
        <Tooltip label={resummarizeTip}>
          <Button
            variant="iconCompact"
            style={hdrBtnStyle}
            disabled={resummarizeDisabled}
            aria-label={resummarizeTip}
            onClick={onResummarize}
          >
            <Icon name="refresh" size={13} />
          </Button>
        </Tooltip>
        <Tooltip label={settingsTip}>
          <Button
            variant="iconCompact"
            style={hdrBtnStyle}
            aria-label={settingsTip}
            onClick={onOpenSettings}
          >
            <Icon name="sliders" size={13} />
          </Button>
        </Tooltip>
        <Tooltip label={closeTip} shortcut="Esc">
          <Button
            variant="iconCompact"
            style={hdrBtnStyle}
            aria-label={closeTip}
            onClick={onClose}
          >
            <Icon name="x" size={13} />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
