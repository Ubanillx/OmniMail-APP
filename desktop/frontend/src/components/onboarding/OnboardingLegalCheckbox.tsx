import { useI18n } from "../../i18n";
import { Checkbox } from "../common/Checkbox";
import { Button } from "../ui/button";

export function OnboardingLegalCheckbox({
  checked,
  onChange,
  onOpenDoc,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  onOpenDoc: (doc: "terms" | "privacy") => void;
}) {
  const { t } = useI18n();
  return (
    <Checkbox
      checked={checked}
      onChange={onChange}
      ariaLabel={t("onboarding.agreeLegalAria")}
    >
      <span className="onboarding-legal-text">
        {t("onboarding.readAndAgreePrefix")}
        <Button
          variant="plain"
          className="onboarding-legal-link"
          onClick={() => onOpenDoc("terms")}
        >
          {t("onboarding.termsLink")}
        </Button>
        {t("onboarding.legalAndConj")}
        <Button
          variant="plain"
          className="onboarding-legal-link"
          onClick={() => onOpenDoc("privacy")}
        >
          {t("onboarding.privacyLink")}
        </Button>
      </span>
    </Checkbox>
  );
}
