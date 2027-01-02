import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "../../../i18n";
import { FadeScroll } from "../../common/scroll-fade/FadeScroll";
import { Button } from "../../ui/button";
import { ConnectSyncDock } from "../ConnectSyncDock";
import type { Step } from "./SetupLayout";
import { useStageSlots, useStepLayerMeta } from "./SetupStageContext";

export function SetupIntro({
  title,
  description,
  children,
  showConnections = false,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  showConnections?: boolean;
}) {
  const slots = useStageSlots();
  const { phase, direction } = useStepLayerMeta();
  if (!slots) return null;
  const exiting = phase === "exiting";
  return createPortal(
    <div
      className="ob-slide-pane ob-intro-pane"
      data-phase={phase}
      data-dir={direction}
      inert={exiting || undefined}
      aria-hidden={exiting || undefined}
    >
      <h1 className="onboarding-title">{title}</h1>
      {description && <p className="onboarding-subtitle">{description}</p>}
      {showConnections && <ConnectSyncDock inline />}
      {children}
    </div>,
    slots.intro,
  );
}

export interface SetupPanelProps {
  step: Step;
  title: ReactNode;
  children: ReactNode;
  action: ReactNode;
  secondary?: ReactNode;
  onBack?: () => void;
  busy?: boolean;
}

export function SetupPanel({
  title,
  children,
  action,
  secondary,
  onBack,
  busy,
}: SetupPanelProps) {
  const { t } = useI18n();
  const slots = useStageSlots();
  const { phase, direction } = useStepLayerMeta();
  if (!slots) return null;
  const exiting = phase === "exiting";
  const layerProps = {
    "data-phase": phase,
    "data-dir": direction,
    inert: exiting || undefined,
    "aria-hidden": exiting || undefined,
  } as const;

  return (
    <>
      {createPortal(
        <div className="ob-slide-pane ob-head-pane" {...layerProps}>
          <h2>{title}</h2>
        </div>,
        slots.header,
      )}
      {createPortal(
        <div className="ob-slide-pane ob-body-pane" {...layerProps}>
          <FadeScroll
            label={t("onboarding.pageScrollLabel")}
            className="ob-panel-body"
            surface="--bg-sheet"
          >
            {children}
          </FadeScroll>
        </div>,
        slots.body,
      )}
      {createPortal(
        <div className="ob-slide-pane ob-foot-pane" {...layerProps}>
          {secondary}
          <div className="ob-actions">
            {onBack && (
              <Button variant="ghost" disabled={busy} onClick={onBack}>
                {t("onboarding.prevStep")}
              </Button>
            )}
            {action}
          </div>
        </div>,
        slots.footer,
      )}
    </>
  );
}
