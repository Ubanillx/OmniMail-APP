export type TooltipPlacement = "bottom" | "top" | "right" | "left";

export interface TooltipAnchorPos {
  left: number;
  top: number;
  side: TooltipPlacement;
}

export function isElementTruncated(el: HTMLElement): boolean {
  return el.scrollWidth > el.clientWidth + 1;
}

export function computeTooltipPos(
  el: HTMLElement,
  placement: TooltipPlacement,
  width = 120,
  height = 30,
): TooltipAnchorPos {
  const r = el.getBoundingClientRect();
  const clamp = (value: number, max: number) =>
    Math.max(8, Math.min(value, max - 8));
  const maxX = window.innerWidth - width;
  const maxY = window.innerHeight - height;

  if (placement === "right" || placement === "left") {
    const right = window.innerWidth - r.right;
    const left = r.left;
    const useRight =
      placement === "right"
        ? right >= width + 16 || right >= left
        : left < width + 16 && right > left;
    return {
      left: clamp(useRight ? r.right + 8 : r.left - width - 8, maxX),
      // 左右侧的动画使用 translateY(-50%)，定位点取气泡中心。
      top: clamp(r.top + (r.height - height) / 2, maxY) + height / 2,
      side: useRight ? "right" : "left",
    };
  }

  const below = window.innerHeight - r.bottom;
  const above =
    placement === "top"
      ? r.top >= height + 14 || r.top >= below
      : below < height + 14 && r.top > below;
  return {
    left: clamp(r.left + (r.width - width) / 2, maxX),
    top: clamp(above ? r.top - height - 6 : r.bottom + 6, maxY),
    side: above ? "top" : "bottom",
  };
}
