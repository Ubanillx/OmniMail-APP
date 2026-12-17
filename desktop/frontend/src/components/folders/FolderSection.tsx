import { useState } from "react";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { canUseFolders, folderTree } from "../../state/cloudFolders";
import { Button } from "../ui/button";
import { Icon } from "../common/Icon";
import { Tooltip } from "../common/Tooltip";
import { ModalShell } from "../common/ModalShell";
import { FolderBranch } from "./FolderBranch";

export function FolderSection({
  onNavigate,
  modal = false,
}: {
  onNavigate?: () => void;
  modal?: boolean;
}) {
  const { workspace, mailStore } = useApp();
  const { t } = useI18n();
  const [collapsed, setCollapsed] = useState(false);
  const accounts = workspace.accounts.filter(
    (a) =>
      canUseFolders(a) ||
      workspace.folders?.some((f) => f.accountId === a.id && f.localOnly),
  );
  const current = accounts.find((a) => a.id === mailStore.activeAccountId);
  const canCreate = current
    ? canUseFolders(current)
    : accounts.some(canUseFolders);
  const groups = (current ? [current] : accounts)
    .map((account) => ({
      account,
      rows: (workspace.folders ?? []).filter((f) => f.accountId === account.id),
    }))
    .filter((g) => g.rows.length);
  if (!accounts.length && !modal) return null;
  function create() {
    setCollapsed(false);
    workspace.setOverlay({ type: "create-folder", accountId: current?.id });
  }
  const rules = () => workspace.setOverlay({ type: "settings", tab: "rules" });
  return (
    <section className="cloud-folders" aria-label={t("folders.title")}>
      <div className="folder-heading">
        {!modal && (
          <Button
            variant="plain"
            className="folder-toggle"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            <Icon name={collapsed ? "chevronRight" : "chevronDown"} size={12} />
            <span className="truncate">{t("folders.title")}</span>
          </Button>
        )}
        <Tooltip label={t("folders.rules")}>
          <Button
            variant="plain"
            aria-label={t("folders.rules")}
            onClick={rules}
            className="folder-tool"
          >
            <Icon name="rule" size={15} />
            {modal && t("folders.manage")}
          </Button>
        </Tooltip>
        {canCreate && (
          <Tooltip label={t("folders.new")}>
            <Button
              variant="plain"
              aria-label={t("folders.new")}
              onClick={create}
              className="folder-tool"
            >
              <Icon name="plus" size={15} />
              {modal && t("folders.new")}
            </Button>
          </Tooltip>
        )}
      </div>
      {!collapsed && (
        <>
          {workspace.foldersFailed && (
            <Button
              variant="plain"
              className="folder-note"
              onClick={workspace.reloadFolders}
            >
              {t("folders.loadFailed")} · {t("folders.retry")}
            </Button>
          )}
          {workspace.foldersLoading && (
            <div className="folder-pending" aria-busy="true" />
          )}
          {!workspace.foldersLoading &&
            !workspace.foldersFailed &&
            !groups.length &&
            canCreate && (
              <Button className="folder-first" variant="plain" onClick={create}>
                <Icon name="folder" size={15} />
                {t("folders.new")}
              </Button>
            )}
          {groups.map(({ account, rows }) => (
            <div key={account.id}>
              {accounts.length > 1 && (
                <div className="folder-account truncate" title={account.email}>
                  {account.email}
                </div>
              )}
              {folderTree(rows).map((node) => (
                <FolderBranch
                  key={node.folder.id}
                  node={node}
                  depth={0}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </>
      )}
    </section>
  );
}

export function FoldersModal() {
  const { workspace } = useApp();
  const { t } = useI18n();
  const close = () => workspace.setOverlay({ type: "none" });
  return (
    <ModalShell heading={t("folders.title")} maxWidth={420} onClose={close}>
      <FolderSection modal onNavigate={close} />
    </ModalShell>
  );
}
