import { useEffect, useRef, useState } from "react";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import { BrandLogo } from "../common/BrandLogo";
import { Checkbox } from "../common/Checkbox";
import { Icon } from "../common/Icon";
import { FadeScroll } from "../common/scroll-fade/FadeScroll";
import {
  WindowControls,
  handleDragRegionDoubleClick,
} from "../shell/WindowControls";
import { Button } from "../ui/button";
import { OnboardingAppearancePicker } from "./OnboardingAppearancePicker";

export function OnboardingScreen() {
  const { workspace, desktopBridge, toastStore } = useApp();
  const { t } = useI18n();
  const [agreedLegal, setAgreedLegal] = useState(false);
  const [legalError, setLegalError] = useState(false);
  const [legalShaking, setLegalShaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const legalRowRef = useRef<HTMLDivElement>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const dataDir = desktopBridge.storage.dataDir;
  const markLegalAgreed = () => {
    setAgreedLegal(true);
    setLegalError(false);
    setLegalShaking(false);
  };
  const openDoc = (doc: "terms" | "privacy") =>
    workspace.setOverlay({
      type: "legal-doc",
      doc,
      onAgree: agreedLegal ? undefined : markLegalAgreed,
    });

  const nudgeLegalConsent = () => {
    setLegalError(true);
    setLegalShaking(false);
    window.requestAnimationFrame(() => {
      setLegalShaking(true);
      legalRowRef.current
        ?.querySelector<HTMLElement>('[role="checkbox"]')
        ?.focus();
    });
    if (shakeTimerRef.current !== null)
      window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(
      () => setLegalShaking(false),
      280,
    );
  };

  const requireLegalAndCommit = async (nextAction: () => void) => {
    if (submitting) return;
    if (!agreedLegal) {
      nudgeLegalConsent();
      return;
    }
    setSubmitting(true);
    try {
      await desktopBridge.completeInitialSetup(dataDir);
      nextAction();
    } catch (err) {
      toastStore.pushToast({
        tone: "danger",
        title: t("onboarding.saveDataDirFailed"),
        detail:
          err instanceof Error
            ? err.message
            : t("onboarding.checkDirPermFallback"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="onboarding-page">
      <header
        className="onboarding-topbar window-drag-region"
        onDoubleClick={handleDragRegionDoubleClick}
      >
        <div className="onboarding-topbar-spacer" />
        <WindowControls />
      </header>

      <FadeScroll
        className="onboarding-scroll"
        surface="--bg-canvas"
        label={t("onboarding.pageScrollLabel")}
      >
        <main className="onboarding-stage">
          <div className="onboarding-header">
            <div className="onboarding-brand-mark">
              <BrandLogo size={56} showWordmark={false} />
            </div>
            <h1 className="onboarding-title">{t("onboarding.setupHeading")}</h1>
            <p className="onboarding-subtitle">
              {t("onboarding.setupSubtitle")}
            </p>
          </div>

          <OnboardingAppearancePicker />

          <div className="onboarding-footer-stack">
            <div
              ref={legalRowRef}
              className={`onboarding-legal-row${legalError ? " is-error" : ""}${legalShaking ? " is-shaking" : ""}`}
            >
              <Checkbox
                checked={agreedLegal}
                onChange={(next) =>
                  next ? markLegalAgreed() : setAgreedLegal(false)
                }
                ariaLabel={t("onboarding.agreeLegalAria")}
              >
                <span className="onboarding-legal-text">
                  {t("onboarding.readAndAgreePrefix")}
                  <Button
                    variant="plain"
                    className="onboarding-legal-link"
                    onClick={() => openDoc("terms")}
                  >
                    {t("onboarding.termsLink")}
                  </Button>
                  {t("onboarding.legalAndConj")}
                  <Button
                    variant="plain"
                    className="onboarding-legal-link"
                    onClick={() => openDoc("privacy")}
                  >
                    {t("onboarding.privacyLink")}
                  </Button>
                </span>
              </Checkbox>
              {legalError && (
                <div className="onboarding-legal-error" role="alert">
                  <Icon name="alertCircle" size={14} />
                  <span>{t("onboarding.agreeLegalRequiredToast")}</span>
                </div>
              )}
            </div>

            <Button
              className="onboarding-primary-btn"
              disabled={submitting}
              onClick={() =>
                void requireLegalAndCommit(() =>
                  workspace.setOverlay({ type: "add-account" }),
                )
              }
            >
              <span>{t("onboarding.addFirstMailboxBtn")}</span>
              <Icon name="arrowRight" size={16} />
            </Button>

            <div className="onboarding-secondary-row">
              <Button
                variant="plain"
                className="onboarding-secondary-link"
                disabled={submitting}
                onClick={() =>
                  void requireLegalAndCommit(() =>
                    workspace.setOverlay({ type: "manual-imap" }),
                  )
                }
              >
                {t("onboarding.manualImapDirectBtn")}
              </Button>
              <span className="onboarding-secondary-sep" aria-hidden="true" />
              <Button
                variant="plain"
                className="onboarding-secondary-link"
                disabled={submitting}
                onClick={() =>
                  void requireLegalAndCommit(() => workspace.setScreen("mail"))
                }
              >
                {t("onboarding.skipForNowBtn")}
              </Button>
            </div>
          </div>
        </main>
      </FadeScroll>
    </div>
  );
}
