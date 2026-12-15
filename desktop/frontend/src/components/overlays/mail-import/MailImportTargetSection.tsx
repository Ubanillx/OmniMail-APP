import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { useState } from "react";
import { useI18n } from "../../../i18n";
import type { EmailAccount } from "../../../types/account";
import { isLocalArchiveAccount } from "../../../types/account";
import { resolveSidebarAccountTitle } from "../../../utils/accountDisplay";
import { Checkbox } from "../../common/Checkbox";
import { CustomSelect } from "../../common/CustomSelect";
import { Icon } from "../../common/Icon";

export function MailImportTargetSection({
  accounts,
  accountId,
  folder,
  markAsRead,
  skipDuplicates,
  mapSubdirsToLabels,
  tagLabelName,
  creatingArchive,
  onAccountChange,
  onFolderChange,
  onMarkAsReadChange,
  onSkipDuplicatesChange,
  onMapSubdirsChange,
  onTagLabelChange,
  onCreateLocalArchive,
}: {
  accounts: EmailAccount[];
  accountId: string;
  folder: string;
  markAsRead: boolean;
  skipDuplicates: boolean;
  mapSubdirsToLabels: boolean;
  tagLabelName: string;
  creatingArchive: boolean;
  onAccountChange: (id: string) => void;
  onFolderChange: (folder: string) => void;
  onMarkAsReadChange: (v: boolean) => void;
  onSkipDuplicatesChange: (v: boolean) => void;
  onMapSubdirsChange: (v: boolean) => void;
  onTagLabelChange: (v: string) => void;
  onCreateLocalArchive: (name: string, email: string) => Promise<boolean>;
}) {
  const { lang, t } = useI18n();
  const [showNewArchive, setShowNewArchive] = useState(accounts.length === 0);
  const [archiveName, setArchiveName] = useState("");
  const [archiveEmail, setArchiveEmail] = useState("");

  const accountOptions =
    accounts.length > 0
      ? accounts.map((acc) => ({
          value: acc.id,
          label: resolveSidebarAccountTitle(acc, lang),
          sublabel: isLocalArchiveAccount(acc)
            ? t("mailImport.localArchiveBadge")
            : acc.email,
        }))
      : [{ value: "", label: t("mailImport.targetAccountPlaceholder") }];

  const handleCreate = async () => {
    const ok = await onCreateLocalArchive(archiveName, archiveEmail);
    if (ok) {
      setArchiveName("");
      setArchiveEmail("");
      setShowNewArchive(false);
    }
  };

  return (
    <div className="settings-card mail-import-section">
      <div className="row-between">
        <strong style={{ fontSize: 13 }}>
          {t("mailImport.targetSectionTitle")}
        </strong>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowNewArchive((v) => !v)}
        >
          <Icon name="archive" size={14} />
          {t("mailImport.createLocalArchiveToggle")}
        </Button>
      </div>

      {accounts.length === 0 && (
        <div className="text-xs text-muted">
          {t("mailImport.noAccountHint")}
        </div>
      )}

      {showNewArchive && (
        <div className="mail-import-archive-box">
          <div className="mail-import-grid">
            <Label className="mail-import-field text-xs text-muted">
              <span>{t("mailImport.localArchiveNameLabel")}</span>
              <Input
                maxLength={24}
                value={archiveName}
                onChange={(e) => setArchiveName(e.target.value)}
                placeholder={t("mailImport.localArchiveNamePlaceholder")}
              />
            </Label>
            <Label className="mail-import-field text-xs text-muted">
              <span>{t("mailImport.localArchiveEmailLabel")}</span>
              <Input
                maxLength={160}
                value={archiveEmail}
                onChange={(e) => setArchiveEmail(e.target.value)}
                placeholder={t("mailImport.localArchiveEmailPlaceholder")}
              />
            </Label>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <Button
              size="sm"
              disabled={creatingArchive || !archiveName.trim()}
              onClick={() => void handleCreate()}
            >
              {t("mailImport.localArchiveCreateBtn")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowNewArchive(false)}
            >
              {t("mailImport.localArchiveCancelBtn")}
            </Button>
          </div>
        </div>
      )}

      <div className="mail-import-grid">
        <div className="mail-import-field">
          <span className="text-xs text-muted">
            {t("mailImport.targetAccountLabel")}
          </span>
          <CustomSelect
            fullWidth
            value={accountId}
            disabled={accounts.length === 0}
            ariaLabel={t("mailImport.targetAccountAria")}
            options={accountOptions}
            onChange={(val) => onAccountChange(String(val))}
          />
        </div>
        <div className="mail-import-field">
          <span className="text-xs text-muted">
            {t("mailImport.targetFolderLabel")}
          </span>
          <CustomSelect
            fullWidth
            value={folder}
            ariaLabel={t("mailImport.targetFolderAria")}
            options={[
              { value: "archive", label: t("mailImport.folderArchive") },
              { value: "inbox", label: t("mailImport.folderInbox") },
              { value: "sent", label: t("mailImport.folderSent") },
            ]}
            onChange={(val) => onFolderChange(String(val))}
          />
        </div>
      </div>

      <Label className="mail-import-field text-xs text-muted">
        <span>{t("mailImport.extraTagLabel")}</span>
        <Input
          maxLength={30}
          value={tagLabelName}
          onChange={(e) => onTagLabelChange(e.target.value)}
          placeholder={t("mailImport.extraTagPlaceholder")}
        />
      </Label>

      <div className="mail-import-options">
        <Checkbox checked={markAsRead} onChange={onMarkAsReadChange}>
          {t("mailImport.markAsReadLabel")}
        </Checkbox>
        <Checkbox checked={skipDuplicates} onChange={onSkipDuplicatesChange}>
          {t("mailImport.skipDuplicatesLabel")}
        </Checkbox>
        <Checkbox checked={mapSubdirsToLabels} onChange={onMapSubdirsChange}>
          {t("mailImport.mapSubdirsLabel")}
        </Checkbox>
      </div>
    </div>
  );
}
