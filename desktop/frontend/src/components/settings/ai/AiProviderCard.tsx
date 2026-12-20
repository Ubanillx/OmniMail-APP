import { useState } from "react";
import { useI18n } from "../../../i18n";
import { useApp } from "../../../state/AppContext";
import { AsyncActionButton } from "../../common/AsyncActionButton";
import { CustomSelect } from "../../common/CustomSelect";
import { Icon } from "../../common/Icon";
import { AiProviderFields } from "./AiProviderFields";
import {
  getProviderSelectOptions,
  resolveAiProvider,
  type AiProviderOption,
} from "./providerOptions";
import { useAiProviderForm } from "./useAiProviderForm";

export function AiProviderCard() {
  const { workspace } = useApp();
  const { t } = useI18n();
  const [providerId, setProviderId] = useState<string>();
  const provider = resolveAiProvider(
    providerId ?? workspace.settings.aiProvider,
    t,
  );
  return (
    <AiProviderFormCard
      key={provider.value}
      provider={provider}
      onProviderChange={setProviderId}
    />
  );
}

function AiProviderFormCard({
  provider,
  onProviderChange,
}: {
  provider: AiProviderOption;
  onProviderChange: (id: string) => void;
}) {
  const { workspace } = useApp();
  const { t } = useI18n();
  const form = useAiProviderForm(
    provider,
    workspace.settings,
    workspace.applySettingsFromBackend,
    workspace.activeProfileId,
  );
  const locked = Boolean(form.busy);
  const hint = {
    preset: "settings.aiFooterPresetHint",
    ollama: "settings.aiFooterOllamaHint",
    custom: "settings.aiFooterCustomHint",
  } as const;
  const error = form.feedback?.error;
  return (
    <section
      className="settings-card ai-provider-settings"
      aria-label={t("settings.aiByokSection")}
    >
      <div className="row-between">
        <strong className="settings-section-title">
          {t("settings.aiByokSection")}
        </strong>
        {form.dirty && (
          <span className="text-xs text-muted">
            {t("settings.unsavedSettings")}
          </span>
        )}
      </div>
      <div className="ai-provider-field">
        <span>{t("settings.aiProviderLabel")}</span>
        <div className="ai-provider-control">
          <CustomSelect
            fullWidth
            ariaLabel={t("settings.aiProviderSelectAria")}
            value={provider.value}
            options={getProviderSelectOptions(t)}
            disabled={locked}
            onChange={onProviderChange}
          />
          {(provider.mode !== "preset" || (!form.keyMask && !form.models)) && (
            <span className="text-xs text-muted">{t(hint[provider.mode])}</span>
          )}
        </div>
      </div>
      <AiProviderFields provider={provider} form={form} />
      <div className="ai-provider-footer">
        {form.feedback ? (
          <p
            className={"ai-provider-feedback" + (error ? " error" : " success")}
            role={error ? "alert" : "status"}
          >
            <Icon name={error ? "alertCircle" : "checkCircle"} size={16} />
            {form.feedback.saved && !workspace.settings.aiEnabled
              ? t("settings.aiSetupComplete")
              : form.feedback.message}
          </p>
        ) : (
          <span className="text-xs text-muted">{t("settings.aiTestHint")}</span>
        )}
        <div className="settings-actions">
          <AsyncActionButton
            size="sm"
            variant="secondary"
            status={form.busy === "test" ? "loading" : "idle"}
            disabled={locked || !form.canSaveOrTest}
            idleIcon="zap"
            idleLabel={t("settings.aiTestConnIdle")}
            loadingLabel={t("settings.aiTestConnLoading")}
            onClick={() => void form.run("test")}
          />
          <AsyncActionButton
            size="sm"
            status={form.busy === "save" ? "loading" : "idle"}
            disabled={locked || !form.canSaveOrTest || !form.dirty}
            idleLabel={t("settings.aiSaveConfigIdle")}
            loadingLabel={t("settings.aiSaveConfigLoading")}
            onClick={() => void form.run("save")}
          />
        </div>
      </div>
    </section>
  );
}
