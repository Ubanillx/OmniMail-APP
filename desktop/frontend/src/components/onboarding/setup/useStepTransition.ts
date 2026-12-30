import { useCallback, useEffect, useRef, useState } from "react";
import type { Step } from "./SetupLayout";

export type StepDirection = "fwd" | "back";
export type StepPanePhase = "idle" | "entering" | "exiting";

/** 与 setup-motion.css 中的退场/入场时长保持一致 */
export const OB_STEP_EXIT_MS = 175;
export const OB_STEP_SETTLE_MS = 430;
const REDUCED_EXIT_MS = 100;
const REDUCED_SETTLE_MS = 115;

export function prefersReducedMotion(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export interface StepTransitionState {
  step: Step;
  exitingStep: Step | null;
  direction: StepDirection;
  transitioning: boolean;
  maxReached: Step;
  goToStep: (target: Step) => void;
  phaseFor: (target: Step) => StepPanePhase | null;
}

export function useStepTransition(initialStep: Step = 1): StepTransitionState {
  const [step, setStep] = useState<Step>(initialStep);
  const [exitingStep, setExitingStep] = useState<Step | null>(null);
  const [direction, setDirection] = useState<StepDirection>("fwd");
  const [transitioning, setTransitioning] = useState(false);
  const [maxReached, setMaxReached] = useState<Step>(initialStep);

  const stepRef = useRef<Step>(initialStep);
  const exitTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const goToStep = useCallback(
    (target: Step) => {
      const current = stepRef.current;
      if (target === current) return;

      clearTimers();
      const reduced = prefersReducedMotion();
      const nextDir: StepDirection = target > current ? "fwd" : "back";

      stepRef.current = target;
      setDirection(nextDir);
      setExitingStep(current);
      setStep(target);
      setTransitioning(true);
      setMaxReached((prev) => (target > prev ? target : prev));

      exitTimerRef.current = window.setTimeout(
        () => {
          setExitingStep(null);
          exitTimerRef.current = null;
        },
        reduced ? REDUCED_EXIT_MS : OB_STEP_EXIT_MS,
      );

      settleTimerRef.current = window.setTimeout(
        () => {
          setTransitioning(false);
          settleTimerRef.current = null;
        },
        reduced ? REDUCED_SETTLE_MS : OB_STEP_SETTLE_MS,
      );
    },
    [clearTimers],
  );

  const phaseFor = useCallback(
    (target: Step): StepPanePhase | null => {
      if (target === step) return transitioning ? "entering" : "idle";
      if (target === exitingStep) return "exiting";
      return null;
    },
    [exitingStep, step, transitioning],
  );

  return {
    step,
    exitingStep,
    direction,
    transitioning,
    maxReached,
    goToStep,
    phaseFor,
  };
}
