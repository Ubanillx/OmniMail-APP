import { createPortal } from "react-dom";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { Icon } from "../common/Icon";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { SpaceChoice } from "./SpaceChoice";
import { useProfileActions } from "./useProfileActions";
import { useSidebarPopover } from "./useSidebarPopover";

export function ProfileSwitcherCard({
  compact = false,
  rail = false,
}: {
  compact?: boolean;
  rail?: boolean;
}) {
  const { workspace } = useApp();
  const { t, localizeText } = useI18n();
  const active = workspace.activeProfile;
  const name = localizeText(active?.name || t("common.personalWorkspace"));
  const available =
    !active?.locked &&
    (!workspace.overlay || workspace.overlay.type === "none") &&
    (!rail || !workspace.leftNavOpen);
  const {
    id,
    trigger: triggerRef,
    menu: menuRef,
    geometry: geo,
    close,
    enter,
    leave,
    stop,
    onTriggerKeyDown,
    onMenuKeyDown,
    activate,
  } = useSidebarPopover(available, rail ? "right-end" : "vertical");
  const { busy, choose, manage, lock } = useProfileActions(() => {
    close();
    if (compact) workspace.setLeftNavOpen(false);
  });
  return (
    <>
      <Button
        variant="plain"
        className={
          rail
            ? "icon-rail-btn space-trigger rail-space-trigger"
            : "space-trigger"
        }
        ref={triggerRef}
        aria-label={t("sidebar.railSwitchProfileTip", { name })}
        aria-haspopup="menu"
        aria-expanded={!!geo}
        aria-controls={geo ? id : undefined}
        disabled={busy}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !busy) enter();
        }}
        onPointerLeave={leave}
        onKeyDown={onTriggerKeyDown}
        onClick={(e) => activate(e.detail === 0)}
      >
        <Icon name="workspace" size={17} className="space-symbol" />
        {!rail && (
          <>
            <span className="truncate">{name}</span>
            <Icon name="chevronUp" size={14} className="space-chevron" />
          </>
        )}
      </Button>
      {geo &&
        createPortal(
          <div
            className="sidebar-popup space-popup"
            id={id}
            ref={menuRef}
            role="menu"
            aria-label={t("sidebar.switchProfileAria")}
            style={{
              left: geo.left,
              top: geo.top,
              bottom: geo.bottom,
              width: geo.width,
              maxHeight: geo.maxHeight,
            }}
            data-side={geo.side}
            onPointerEnter={stop}
            onPointerLeave={leave}
            onKeyDown={onMenuKeyDown}
          >
            <div className="space-popup-list" role="group">
              {workspace.profiles.map((profile) => {
                const current = profile.id === workspace.activeProfileId;
                const label = localizeText(profile.name);
                return (
                  <Button
                    key={profile.id}
                    variant="plain"
                    className="space-option"
                    role="menuitemradio"
                    aria-checked={current}
                    onClick={() => void choose(profile)}
                  >
                    <SpaceChoice
                      name={label}
                      current={current}
                      locked={profile.locked}
                    />
                  </Button>
                );
              })}
            </div>
            <Separator className="space-divider" />
            {active?.pinEnabled && (
              <Button
                role="menuitem"
                variant="plain"
                className="space-option"
                onClick={() => void lock()}
              >
                <Icon name="lock" size={14} />
                {t("sidebar.lockWorkspaceAria")}
              </Button>
            )}
            <div className="space-menu-actions" role="group">
              <Button
                role="menuitem"
                variant="plain"
                className="space-option"
                aria-label={t("overlays.profNewWorkspaceBtn")}
                onClick={() => manage("create")}
              >
                <Icon name="plus" size={15} />
                {t("overlays.profNewShort")}
              </Button>
              <Button
                role="menuitem"
                variant="plain"
                className="space-option"
                aria-label={t("overlays.profManageHeading")}
                onClick={() => manage("switch")}
              >
                <Icon name="settings" size={15} />
                {t("overlays.profManageShort")}
              </Button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
