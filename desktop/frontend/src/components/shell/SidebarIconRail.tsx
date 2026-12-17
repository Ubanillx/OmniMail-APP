import { ContactsNavEntry, type ContactsEntryProps } from "./ContactsNavEntry";
import { ProfileSwitcherCard } from "./ProfileSwitcherCard";
import { SpamTrashFolders } from "./SpamTrashFolders";
import { Button } from "../ui/button";
import { Fragment } from "react";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { useOptionalChatView } from "../../state/ChatViewContext";
import { Icon } from "../common/Icon";
import { CalendarRailEntry } from "./CalendarRailEntry";
import { Tooltip } from "../common/Tooltip";
import { countForFolder, getMainFolders } from "./sidebarFolders";
export * from "./sidebarFolders";

const NON_CHAT_FOLDERS = ["drafts", "outbox", "scheduled", "spam", "trash"];

export function SidebarIconRail({
  onContactView,
  onExpand,
  isMac = false,
}: ContactsEntryProps & { onExpand?: () => void; isMac?: boolean }) {
  const { workspace, mailStore, composeStore, aiStore } = useApp();
  const chatView = useOptionalChatView();
  const { t } = useI18n();
  const { mails, folderCounts, activeFolder, activeLabelId, searchQuery } =
    mailStore;
  const folders = getMainFolders(t);
  const inMail = workspace.screen === "mail";
  const isChatMode = chatView?.viewMode === "chat";
  const inboxCount = countForFolder(mails, "inbox", folderCounts);

  const openSidebarOrDrawer = () => {
    if (onExpand) {
      onExpand();
      return;
    }
    aiStore.setAiOpen(false);
    workspace.setLeftNavOpen(true);
  };
  const toggleTip = onExpand
    ? t("sidebar.expandTip")
    : t("sidebar.openDrawerTip");
  const toggleShortcut = onExpand ? (isMac ? "⌘B" : "Ctrl+B") : undefined;

  return (
    <aside
      className="panel-card icon-rail-pane"
      aria-label={t("sidebar.iconRailAria")}
    >
      <div className="icon-rail-stack">
        <Tooltip label={toggleTip} shortcut={toggleShortcut} placement="right">
          <Button
            variant="plain"
            className="icon-rail-btn icon-rail-trigger"
            onClick={openSidebarOrDrawer}
            aria-label={toggleTip}
          >
            <Icon name={onExpand ? "chevronRight" : "menu"} size={15} />
          </Button>
        </Tooltip>

        <Tooltip
          label={t("sidebar.composeNewTip")}
          shortcut="C"
          placement="right"
        >
          <Button
            variant="plain"
            className="icon-rail-compose"
            onClick={() => composeStore.openNewCompose()}
            aria-label={t("sidebar.compose")}
          >
            <Icon name="pen" size={15} />
          </Button>
        </Tooltip>

        <div className="icon-rail-divider" />

        {folders.map((item) => {
          const isActive =
            inMail &&
            !isChatMode &&
            !activeLabelId &&
            !searchQuery &&
            activeFolder === item.id;
          const count = countForFolder(mails, item.id, folderCounts);
          return (
            <Fragment key={item.id}>
              <Tooltip
                label={item.label}
                badge={count}
                shortcut={item.shortcut}
                placement="right"
              >
                <Button
                  variant="plain"
                  className={`icon-rail-btn ${isActive ? "active" : ""}`}
                  onClick={() => {
                    chatView?.setViewMode("list");
                    workspace.setScreen("mail");
                    mailStore.selectFolder(item.id);
                  }}
                  aria-label={item.label}
                >
                  <Icon name={item.icon} size={15} />
                </Button>
              </Tooltip>

              {item.id === "inbox" && chatView && (
                <Tooltip
                  label={t("chat.navLabel")}
                  badge={inboxCount}
                  shortcut="Alt+V"
                  placement="right"
                >
                  <Button
                    variant="plain"
                    className={`icon-rail-btn ${inMail && isChatMode ? "active" : ""}`}
                    onClick={() => {
                      workspace.setScreen("mail");
                      if (NON_CHAT_FOLDERS.includes(activeFolder)) {
                        mailStore.selectFolder("inbox");
                      }
                      chatView.setViewMode("chat");
                    }}
                    aria-label={t("chat.navLabel")}
                  >
                    <Icon name="chatBubble" size={15} />
                  </Button>
                </Tooltip>
              )}
            </Fragment>
          );
        })}
        <Tooltip placement="right" label={t("folders.title")}>
          <Button
            variant="plain"
            aria-label={t("folders.title")}
            className={`icon-rail-btn ${activeFolder.startsWith("imap:") ? "active" : ""}`}
            onClick={() => workspace.setOverlay({ type: "folders" })}
          >
            <Icon name="folder" size={15} />
          </Button>
        </Tooltip>
        <SpamTrashFolders placement="archive" layout="rail" />
        <CalendarRailEntry />
        <ContactsNavEntry layout="rail" onContactView={onContactView} />
      </div>

      <div className="icon-rail-stack">
        <SpamTrashFolders placement="bottom" layout="rail" />
        {workspace.accounts.length === 0 ? (
          <Tooltip label={t("topbar.addFirstAccountTip")} placement="right">
            <Button
              variant="plain"
              className="icon-rail-accounts-badge is-empty"
              onClick={() => workspace.setOverlay({ type: "add-account" })}
              aria-label={t("topbar.addFirstAccountTip")}
            >
              <Icon name="plus" size={10} /> {t("sidebar.railAddAccount")}
            </Button>
          </Tooltip>
        ) : (
          <Tooltip
            label={t("sidebar.railSwitchAccountsTip")}
            badge={workspace.accounts.length}
            placement="right"
          >
            <Button
              variant="plain"
              className="icon-rail-accounts-badge"
              onClick={openSidebarOrDrawer}
              aria-label={t("sidebar.railSwitchAccountsTip")}
            >
              {t("sidebar.railAccountsCount", {
                count: workspace.accounts.length,
              })}
            </Button>
          </Tooltip>
        )}
        <ProfileSwitcherCard rail />
      </div>
    </aside>
  );
}
