import { Button } from "../ui/button";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { isMacClient, usesNativeWindowFrame } from "../../utils/platform";
import { BrandLogo } from "../common/BrandLogo";
import { CalendarCountdown } from "../calendar/CalendarCountdown";
import { Icon } from "../common/Icon";
import { Tooltip } from "../common/Tooltip";
import { TopBarAgentToggle } from "./TopBarAgentControls";
import { TopBarImportChip } from "./TopBarImportChip";
import { TopBarSyncChip } from "./TopBarSyncChip";
import { TopBarUpdateChip } from "./TopBarUpdateChip";
import { TopBarSearch } from "./TopBarSearch";
import { WindowControls, handleDragRegionDoubleClick } from "./WindowControls";

export function TopBar() {
  const { viewport, workspace, updateStore } = useApp();
  const { t } = useI18n();
  const isCompact = viewport === "compact";
  const isMac = isMacClient(updateStore.buildInfo.platform);
  const nativeFrame = usesNativeWindowFrame(updateStore.buildInfo.platform);

  const updateDotTone =
    updateStore.flowState === "ready" || updateStore.flowState === "installing"
      ? "ready"
      : "accent";

  return (
    <header
      className="topbar"
      data-has-update={updateStore.chipVisible ? "true" : undefined}
      onDoubleClick={handleDragRegionDoubleClick}
    >
      <div className="topbar-left">
        <Button
          variant="plain"
          className="topbar-brand-btn"
          onClick={() => workspace.setScreen("mail")}
          aria-label={t("topbar.backToInbox")}
        >
          <BrandLogo size={28} showWordmark />
        </Button>

        <TopBarSyncChip />
        <TopBarImportChip />
        {!isCompact && <CalendarCountdown />}
      </div>

      <TopBarSearch isMac={isMac} />

      <div className="topbar-right">
        <TopBarUpdateChip />
        <TopBarAgentToggle isMac={isMac} />

        <Tooltip label={t("topbar.settingsTooltip")} shortcut="Ctrl+,">
          <Button
            variant="iconOutline"
            className="topbar-settings-btn"
            onClick={() => {
              const goAbout =
                updateStore.chipVisible &&
                typeof window !== "undefined" &&
                window.innerWidth < 860;
              workspace.setOverlay({
                type: "settings",
                tab: goAbout ? "about" : "general",
              });
            }}
            aria-label={t("topbar.openSettings")}
          >
            <Icon name="settings" size={15} />
            {updateStore.chipVisible && (
              <span
                className="topbar-settings-update-dot"
                data-tone={updateDotTone}
                aria-hidden="true"
              />
            )}
          </Button>
        </Tooltip>

        {!nativeFrame && <WindowControls />}
      </div>
    </header>
  );
}
