import { Kbd } from "../ui/kbd";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { formatPlatformShortcut, isMacClient } from "../../utils/platform";
import {
  computeTooltipPos,
  isElementTruncated,
  type TooltipAnchorPos,
  type TooltipPlacement,
} from "./tooltipPosition";

export type { TooltipPlacement } from "./tooltipPosition";

interface TooltipProps {
  label?: string;
  badge?: number | string;
  shortcut?: string;
  placement?: TooltipPlacement;
  delayMs?: number;
  /** 仅当目标元素文本实际水平溢出省略时才显示提示，避免未截断文本重复弹窗 */
  onlyWhenTruncated?: boolean;
  children: ReactNode;
}

let activeTooltipCount = 0;
let lastTooltipClosedAt = 0;

function getTargetElement(wrapper: HTMLElement): HTMLElement {
  return (wrapper.firstElementChild as HTMLElement | null) ?? wrapper;
}

export function Tooltip({
  label,
  badge,
  shortcut,
  placement = "bottom",
  delayMs = 350,
  onlyWhenTruncated = false,
  children,
}: TooltipProps) {
  const [pos, setPos] = useState<TooltipAnchorPos | null>(null);
  const timerRef = useRef<number | null>(null);
  const triggerElRef = useRef<HTMLElement | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    setPos(null);
  }, [clearTimer]);

  const scheduleShow = useCallback(
    (wrapperEl: HTMLElement) => {
      if (!label) return;
      const target = getTargetElement(wrapperEl);
      if (onlyWhenTruncated && !isElementTruncated(target)) return;
      triggerElRef.current = target;
      clearTimer();
      const isWarm =
        activeTooltipCount > 0 || Date.now() - lastTooltipClosedAt < 280;
      if (isWarm) {
        setPos(computeTooltipPos(target, placement));
        return;
      }
      timerRef.current = window.setTimeout(() => {
        if (
          target.isConnected &&
          (!onlyWhenTruncated || isElementTruncated(target))
        ) {
          setPos(computeTooltipPos(target, placement));
        }
      }, delayMs);
    },
    [label, onlyWhenTruncated, clearTimer, placement, delayMs],
  );

  useEffect(() => {
    if (!pos) return;
    activeTooltipCount += 1;
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      activeTooltipCount = Math.max(0, activeTooltipCount - 1);
      lastTooltipClosedAt = Date.now();
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      clearTimer();
    };
  }, [pos, hide, clearTimer]);

  const measureRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !triggerElRef.current) return;
      const next = computeTooltipPos(
        triggerElRef.current,
        placement,
        node.offsetWidth,
        node.offsetHeight,
      );
      setPos((prev) =>
        prev &&
        (prev.left !== next.left ||
          prev.top !== next.top ||
          prev.side !== next.side)
          ? next
          : prev,
      );
    },
    [placement],
  );

  if (!label) return <>{children}</>;

  return (
    <>
      <span
        style={{ display: "contents" }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") scheduleShow(e.currentTarget);
        }}
        onPointerLeave={hide}
        onPointerCancel={hide}
        onFocus={(e: FocusEvent<HTMLElement>) => {
          const target = e.target as HTMLElement | null;
          if (target?.matches?.(":focus-visible")) {
            scheduleShow(e.currentTarget);
          }
        }}
        onBlur={hide}
        onPointerDown={hide}
      >
        {children}
      </span>
      {pos &&
        createPortal(
          <div
            ref={measureRef}
            role="tooltip"
            data-side={pos.side}
            className="custom-tooltip"
            style={{ left: pos.left, top: pos.top }}
          >
            <span>{label}</span>
            {badge !== undefined && Number(badge) > 0 && (
              <span className="tooltip-badge">{badge}</span>
            )}
            {shortcut && (
              <Kbd className="tooltip-kbd">
                {formatPlatformShortcut(shortcut, isMacClient())}
              </Kbd>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
