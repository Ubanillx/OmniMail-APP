import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useI18n } from "../../../i18n";
import { BrandLogo } from "../../common/BrandLogo";
import {
  WindowControls,
  handleDragRegionDoubleClick,
} from "../../shell/WindowControls";
import type { Step } from "./SetupLayout";
import { useSmoothPanelHeight } from "./useSmoothPanelHeight";
import type { StepDirection, StepPanePhase } from "./useStepTransition";

export interface StageSlots {
  intro: HTMLDivElement;
  header: HTMLDivElement;
  body: HTMLDivElement;
  footer: HTMLElement;
}

export interface StepLayerMeta {
  phase: StepPanePhase;
  direction: StepDirection;
}

const StageSlotsContext = createContext<StageSlots | null>(null);
const StepLayerContext = createContext<StepLayerMeta>({
  phase: "idle",
  direction: "fwd",
});

export function useStageSlots(): StageSlots | null {
  return useContext(StageSlotsContext);
}

export function useStepLayerMeta(): StepLayerMeta {
  return useContext(StepLayerContext);
}

export function OnboardingTopBar() {
  return (
    <header
      className="onboarding-topbar window-drag-region"
      onDoubleClick={handleDragRegionDoubleClick}
    >
      <div className="onboarding-topbar-spacer" />
      <WindowControls />
    </header>
  );
}

export function SetupStage({
  step,
  direction,
  children,
}: {
  step: Step;
  direction: StepDirection;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const panelRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const [slots, setSlots] = useState<StageSlots | null>(null);

  useLayoutEffect(() => {
    if (
      introRef.current &&
      headerRef.current &&
      bodyRef.current &&
      footerRef.current
    ) {
      setSlots({
        intro: introRef.current,
        header: headerRef.current,
        body: bodyRef.current,
        footer: footerRef.current,
      });
    }
  }, []);

  useSmoothPanelHeight(panelRef, step, slots !== null);

  return (
    <main className="onboarding-stage" data-step={step} data-dir={direction}>
      <section className="ob-intro ob-intro-anchor">
        <div className="ob-brand-anchor">
          <BrandLogo size={48} showWordmark={false} />
        </div>
        <div ref={introRef} className="ob-slide-slot ob-intro-slot" />
      </section>

      <section
        ref={panelRef}
        className="ob-panel ob-panel-anchor"
        aria-label={t("onboarding.stepCount", { step })}
      >
        <header className="ob-panel-header">
          <div ref={headerRef} className="ob-slide-slot ob-header-slot" />
          <span className="ob-step-counter">
            {t("onboarding.stepCount", { step })}
          </span>
        </header>
        <div ref={bodyRef} className="ob-panel-body-stage" />
        <footer ref={footerRef} className="ob-panel-footer" />
      </section>

      <StageSlotsContext.Provider value={slots}>
        {children}
      </StageSlotsContext.Provider>
    </main>
  );
}

export function SetupStepLayer({
  phase,
  direction,
  children,
}: {
  phase: StepPanePhase;
  direction: StepDirection;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ phase, direction }), [phase, direction]);
  return (
    <StepLayerContext.Provider value={value}>
      {children}
    </StepLayerContext.Provider>
  );
}
