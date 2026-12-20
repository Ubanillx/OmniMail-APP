import { useI18n } from "../../../i18n";
import { AsyncActionButton } from "../../common/AsyncActionButton";
import type { AiProviderForm } from "./useAiProviderForm";

export function ListModelsButton({ form }: { form: AiProviderForm }) {
  const { t } = useI18n();
  return (
    <AsyncActionButton
      variant="secondary"
      status={form.busy === "fetch" ? "loading" : "idle"}
      disabled={Boolean(form.busy) || !form.canFetch}
      idleIcon="refresh"
      idleLabel={t(
        form.models?.length
          ? "settings.aiRefreshModels"
          : "settings.aiFetchModelsPreset",
      )}
      loadingLabel={t("settings.aiFetchingModels")}
      onClick={() => void form.run("fetch")}
    />
  );
}
