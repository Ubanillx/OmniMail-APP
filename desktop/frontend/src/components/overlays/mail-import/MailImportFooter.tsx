import { Button } from "../../ui/button";
import { useI18n } from "../../../i18n";

export function MailImportFooter({
  showProgress,
  active,
  canStart,
  onStart,
  onBackground,
  onStop,
  onNewImport,
  onDone,
}: {
  showProgress: boolean;
  active: boolean;
  canStart: boolean;
  onStart: () => void;
  onBackground: () => void;
  onStop: () => void;
  onNewImport: () => void;
  onDone: () => void;
}) {
  const { t } = useI18n();
  if (!showProgress) {
    return (
      <>
        <span className="text-xs text-muted">
          {t("mailImport.footerIdleHint")}
        </span>
        <Button disabled={!canStart} onClick={onStart}>
          {t("mailImport.startBtn")}
        </Button>
      </>
    );
  }
  if (active) {
    return (
      <>
        <Button variant="secondary" onClick={onBackground}>
          {t("mailImport.backgroundBtn")}
        </Button>
        <Button variant="destructive" onClick={onStop}>
          {t("mailImport.stopBtn")}
        </Button>
      </>
    );
  }
  return (
    <>
      <Button variant="secondary" onClick={onNewImport}>
        {t("mailImport.newImportBtn")}
      </Button>
      <Button onClick={onDone}>{t("mailImport.closeBtn")}</Button>
    </>
  );
}
