import { useI18n } from "../../../i18n";
import type { AppSettings } from "../../../types/settings";
import {
  headerFields,
  nameFields,
  type SharedField,
} from "../../ai/aiPrivacyScope";
import { Checkbox } from "../../common/Checkbox";
import { Icon } from "../../common/Icon";
import { SettingDescription } from "../SettingDescription";
import { SwitchRow } from "../SwitchRow";
import "./ai-sharing.css";

export function AiSharingSettings({
  settings,
  saving,
  onSave,
}: {
  settings: AppSettings;
  saving: boolean;
  onSave: (patch: Partial<AppSettings>) => Promise<void>;
}) {
  const { t } = useI18n();
  const field = (key: SharedField) => {
    const name = `aiInclude${key}` as const;
    const label = t(`settings.aiShare${key}`);
    return (
      <Checkbox
        key={name}
        checked={settings[name]}
        ariaLabel={label}
        disabled={saving}
        onChange={(value) => void onSave({ [name]: value })}
      >
        {label}
      </Checkbox>
    );
  };
  return (
    <section
      className="settings-card ai-sharing"
      aria-label={t("settings.aiSharingTitle")}
    >
      <div className="ai-sharing-heading">
        <Icon name="shield" size={17} />
        <SettingDescription
          heading={t("settings.aiSharingTitle")}
          desc={t("settings.aiSharingHint")}
        />
      </div>
      <div
        className="ai-sharing-fields"
        role="group"
        aria-label={t("settings.aiSharingNames")}
      >
        <strong>{t("settings.aiSharingNames")}</strong>
        {nameFields.map(field)}
      </div>
      <div
        className="ai-sharing-fields"
        role="group"
        aria-label={t("settings.aiSharingHeaders")}
      >
        <strong>{t("settings.aiSharingHeaders")}</strong>
        {headerFields.map(field)}
      </div>
      <SwitchRow
        heading={t("settings.aiShareChatHistory")}
        desc={t("settings.aiSharingHistoryHint")}
        checked={settings.aiIncludeChatHistory}
        disabled={saving}
        onChange={(aiIncludeChatHistory) =>
          void onSave({ aiIncludeChatHistory })
        }
      />
      <div className="ai-sharing-note">
        {t("settings.aiSharingNameHint")} {t("settings.aiSharingScopeNote")}
      </div>
    </section>
  );
}
