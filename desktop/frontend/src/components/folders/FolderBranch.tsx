import { useState, type DragEvent } from "react";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import {
  folderName,
  folderPath,
  type FolderNode,
} from "../../state/cloudFolders";
import { ActionMenu } from "../common/ActionMenu";
import { Button } from "../ui/button";
import { Icon } from "../common/Icon";
import { countForFolder } from "../shell/sidebarFolders";
import { messageType } from "./messageDrag";
import { useFiling } from "./useFiling";

interface BranchProps {
  node: FolderNode;
  depth: number;
  onNavigate?: () => void;
}
export function FolderBranch({ node, depth, onNavigate }: BranchProps) {
  const { folder: f, children } = node;
  const { workspace, mailStore, requestMarkAllRead } = useApp();
  const { t } = useI18n();
  const { openFolder, move } = useFiling();
  const [expanded, setExpanded] = useState(true);
  const [over, setOver] = useState(false);
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const name = folderName(f);
  const path = folderPath(f);
  const active =
    workspace.screen === "mail" &&
    mailStore.activeFolder === f.id &&
    !mailStore.activeLabelId &&
    !mailStore.searchQuery;
  const unread = countForFolder(mailStore.mails, f.id, mailStore.folderCounts);
  function drop(event: DragEvent) {
    setOver(false);
    if (!f.selectable || !event.dataTransfer.types.includes(messageType))
      return;
    event.preventDefault();
    const id = event.dataTransfer.getData(messageType);
    if (!mailStore.mails.some((m) => m.id === id)) return;
    const ids = mailStore.checkedIds.includes(id) ? mailStore.checkedIds : [id];
    void move(ids, f.id, path, f.accountId);
  }
  return (
    <>
      <div
        className={`folder-row${active ? " current" : ""}${over ? " drop" : ""}`}
        style={{ paddingInlineStart: Math.min(5, depth) * 12 }}
        onContextMenu={(e) => {
          if (f.localOnly) return;
          e.preventDefault();
          setAnchor({ x: e.clientX, y: e.clientY });
        }}
        onDragOver={(e) => {
          if (f.selectable && e.dataTransfer.types.includes(messageType)) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setOver(true);
          }
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null))
            setOver(false);
        }}
        onDrop={drop}
      >
        {children.length > 0 ? (
          <Button
            variant="plain"
            className="folder-expander"
            aria-expanded={expanded}
            aria-label={t(expanded ? "folders.collapse" : "folders.expand", {
              name,
            })}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name={expanded ? "chevronDown" : "chevronRight"} size={12} />
          </Button>
        ) : (
          <span className="folder-indent" />
        )}
        <Button
          variant="plain"
          className="folder-link"
          aria-current={active ? "page" : undefined}
          title={path}
          disabled={f.present && !f.selectable}
          onClick={() => {
            openFolder(f);
            onNavigate?.();
          }}
        >
          <Icon
            name={f.present || f.localOnly ? "folder" : "wifiOff"}
            size={15}
          />
          <span className="truncate">{depth ? name : path}</span>
          {!f.present && (!f.localOnly || depth === 0) && (
            <span className="folder-offline">
              {t(
                f.localOnly
                  ? "mailImport.localArchiveBadge"
                  : "folders.offline",
              )}
            </span>
          )}
          {unread > 0 && <span className="nav-count">{unread}</span>}
        </Button>
        {!f.localOnly && (
          <Button
            variant="plain"
            className="folder-more"
            aria-label={t("folders.more", { name })}
            aria-haspopup="menu"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setAnchor({ x: r.left, y: r.bottom });
            }}
          >
            <Icon name="more" size={15} />
          </Button>
        )}
      </div>
      {anchor && (
        <ActionMenu
          {...anchor}
          onClose={() => setAnchor(null)}
          items={[
            {
              icon: "plus",
              label: t("folders.sub"),
              disabled: !f.canCreate,
              onSelect: () =>
                workspace.setOverlay({
                  type: "create-folder",
                  accountId: f.accountId,
                  parentId: f.id,
                }),
            },
            {
              icon: "rule",
              label: t("folders.newRule"),
              disabled: !f.selectable,
              onSelect: () =>
                workspace.setOverlay({
                  type: "rule-editor",
                  seed: { accountId: f.accountId, folderId: f.id },
                }),
            },
            {
              icon: "checkCheck",
              label: t("sidebar.markFolderReadMenu"),
              disabled: !unread,
              onSelect: () =>
                void requestMarkAllRead({ folder: f.id }, unread, path),
            },
            { type: "divider" },
            {
              icon: "pencil",
              label: t("folders.rename"),
              disabled: !f.selectable,
              onSelect: () =>
                workspace.setOverlay({
                  type: "manage-folder",
                  folderId: f.id,
                  remove: false,
                }),
            },
            {
              icon: "trash",
              label: t("folders.remove"),
              danger: true,
              disabled: !f.selectable || children.length > 0,
              onSelect: () =>
                workspace.setOverlay({
                  type: "manage-folder",
                  folderId: f.id,
                  remove: true,
                }),
            },
          ]}
        />
      )}
      {expanded &&
        children.map((child) => (
          <FolderBranch
            node={child}
            depth={depth + 1}
            key={child.folder.id}
            onNavigate={onNavigate}
          />
        ))}
    </>
  );
}
