import { useI18n, type TranslationKey } from "../../i18n";
import { useApp } from "../../state/AppContext";
import type { LanguageCode, ThemePreference } from "../../types/settings";
import { Icon } from "../common/Icon";
import { Button } from "../ui/button";

const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  labelKey: TranslationKey;
}> = [
  { value: "light", labelKey: "onboarding.themeLight" },
  { value: "dark", labelKey: "onboarding.themeDark" },
  { value: "system", labelKey: "onboarding.themeSystem" },
];

const LANGUAGE_OPTIONS: ReadonlyArray<{
  value: LanguageCode;
  label: string;
}> = [
  { value: "zh-CN", label: "简体中文" },
  { value: "en-US", label: "English" },
];

function MiniWindowArt({ variant }: { variant: "light" | "dark" }) {
  return (
    <span className={`ob-mini-win is-${variant}`} aria-hidden="true">
      <span className="ob-mini-bar">
        <span className="ob-mini-brand" />
        <span className="ob-mini-search" />
      </span>
      <span className="ob-mini-body">
        <span className="ob-mini-sidebar">
          <span className="ob-mini-nav is-active" />
          <span className="ob-mini-nav" />
          <span className="ob-mini-nav is-short" />
        </span>
        <span className="ob-mini-list">
          <span className="ob-mini-mail is-unread">
            <span className="ob-mini-dot" />
            <span className="ob-mini-line" />
          </span>
          <span className="ob-mini-mail">
            <span className="ob-mini-line" />
          </span>
          <span className="ob-mini-mail">
            <span className="ob-mini-line is-short" />
          </span>
        </span>
        <span className="ob-mini-reader">
          <span className="ob-mini-heading" />
          <span className="ob-mini-para" />
          <span className="ob-mini-para is-mid" />
          <span className="ob-mini-para is-short" />
        </span>
      </span>
    </span>
  );
}

export function OnboardingAppearancePicker() {
  const { workspace } = useApp();
  const { t } = useI18n();
  const { themePreference, language } = workspace.settings;

  return (
    <div className="ob-prefs">
      <div className="ob-section">
        <span className="ob-section-label">
          {t("onboarding.appearanceLabel")}
        </span>
        <div
          className="ob-theme-grid"
          role="radiogroup"
          aria-label={t("onboarding.initThemeAria")}
        >
          {THEME_OPTIONS.map((opt) => {
            const active = themePreference === opt.value;
            return (
              <Button
                key={opt.value}
                variant="plain"
                role="radio"
                aria-checked={active}
                className={`ob-theme-card${active ? " is-active" : ""}`}
                onClick={() =>
                  workspace.updateSettings({ themePreference: opt.value })
                }
              >
                <span className="ob-theme-frame">
                  {opt.value === "system" ? (
                    <span className="ob-theme-split" aria-hidden="true">
                      <MiniWindowArt variant="light" />
                      <span className="ob-theme-split-dark">
                        <MiniWindowArt variant="dark" />
                      </span>
                      <span className="ob-theme-split-seam" />
                    </span>
                  ) : (
                    <MiniWindowArt variant={opt.value} />
                  )}
                  {active && (
                    <span className="ob-theme-check" aria-hidden="true">
                      <Icon name="check" size={11} />
                    </span>
                  )}
                </span>
                <span className="ob-theme-name">{t(opt.labelKey)}</span>
              </Button>
            );
          })}
        </div>
      </div>

      <div className="ob-lang-row">
        <span className="ob-section-label">
          {t("onboarding.languageLabel")}
        </span>
        <div
          className="ob-lang-segment"
          role="radiogroup"
          aria-label={t("onboarding.initLangAria")}
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.value;
            return (
              <Button
                key={opt.value}
                variant="plain"
                role="radio"
                aria-checked={active}
                lang={opt.value}
                className={`ob-lang-btn${active ? " is-active" : ""}`}
                onClick={() =>
                  workspace.updateSettings({ language: opt.value })
                }
              >
                {opt.label}
              </Button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
