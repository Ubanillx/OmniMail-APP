import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import type { Step } from "./SetupLayout";
import { OB_STEP_SETTLE_MS, prefersReducedMotion } from "./useStepTransition";

/** 切步瞬间把卡片外壳从旧高度平滑过渡到新高度，完成后归回 height: auto */
export function useSmoothPanelHeight(
  panelRef: RefObject<HTMLElement | null>,
  step: Step,
  ready: boolean,
) {
  const lastHeightRef = useRef<number | null>(null);
  const prevStepRef = useRef<Step>(step);
  const animatingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || !ready || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (!animatingRef.current) {
        const height = el.getBoundingClientRect().height;
        if (height > 0) lastHeightRef.current = height;
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [panelRef, ready]);

  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el || !ready) return;

    if (prevStepRef.current === step) {
      const height = el.getBoundingClientRect().height;
      if (height > 0) lastHeightRef.current = height;
      return;
    }

    prevStepRef.current = step;
    const fromHeight = animatingRef.current
      ? el.getBoundingClientRect().height
      : lastHeightRef.current;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    el.style.transition = "none";
    el.style.height = "";
    const toHeight = el.getBoundingClientRect().height;

    if (
      !fromHeight ||
      toHeight <= 0 ||
      Math.abs(toHeight - fromHeight) < 2 ||
      prefersReducedMotion()
    ) {
      animatingRef.current = false;
      el.style.transition = "";
      if (toHeight > 0) lastHeightRef.current = toHeight;
      return;
    }

    animatingRef.current = true;
    el.style.height = `${fromHeight}px`;
    void el.getBoundingClientRect();
    el.style.transition = "height 380ms var(--ease-spring)";
    el.style.height = `${toHeight}px`;

    timerRef.current = window.setTimeout(() => {
      animatingRef.current = false;
      el.style.transition = "";
      el.style.height = "";
      const settled = el.getBoundingClientRect().height;
      if (settled > 0) lastHeightRef.current = settled;
      timerRef.current = null;
    }, OB_STEP_SETTLE_MS);
  }, [panelRef, ready, step]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
}
