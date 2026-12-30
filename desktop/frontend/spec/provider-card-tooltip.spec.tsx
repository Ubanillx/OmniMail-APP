import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ProviderOptionCard } from "../src/components/onboarding/AddAccountCards";
import { PROVIDERS_ENTERPRISE } from "../src/data/providersEnterprise";
import { setCurrentLanguage } from "../src/i18n";

let root: Root;

function dispatchPointer(target: Element, type: "pointerover" | "pointerout") {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, "pointerType", { value: "mouse" });
  target.dispatchEvent(event);
}

function setOverflowMetrics(
  el: HTMLElement,
  clientWidth: number,
  scrollWidth: number,
) {
  Object.defineProperty(el, "clientWidth", {
    configurable: true,
    value: clientWidth,
  });
  Object.defineProperty(el, "scrollWidth", {
    configurable: true,
    value: scrollWidth,
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  setCurrentLanguage("zh-CN");
  document.body.innerHTML = "<div id='mount'></div>";
  root = createRoot(document.getElementById("mount")!);
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.useRealTimers();
});

it("omits native title and only shows custom Tooltip when subtitle actually overflows", async () => {
  const tencent = PROVIDERS_ENTERPRISE[0]!;
  const onSelect = vi.fn();

  await act(async () => {
    root.render(<ProviderOptionCard item={tencent} onSelect={onSelect} />);
  });

  // 不应渲染原生 title 属性，避免未截断时弹出系统气泡遮挡卡片
  expect(document.querySelector("[title]")).toBeNull();

  const sub = document.querySelector<HTMLElement>(".aam-card-sub");
  expect(sub).not.toBeNull();

  // 未截断：悬停后不应弹出自定义 Tooltip
  setOverflowMetrics(sub!, 240, 240);
  await act(async () => {
    dispatchPointer(sub!, "pointerover");
    vi.advanceTimersByTime(500);
  });
  expect(document.querySelector('[role="tooltip"]')).toBeNull();

  await act(async () => {
    dispatchPointer(sub!, "pointerout");
  });

  // 实际发生水平截断：悬停后展示完整文本的自定义 Tooltip，移出后关闭
  setOverflowMetrics(sub!, 160, 248);
  await act(async () => {
    dispatchPointer(sub!, "pointerover");
    vi.advanceTimersByTime(400);
  });
  const tip = document.querySelector('[role="tooltip"]');
  expect(tip).not.toBeNull();
  expect(tip?.className).toContain("custom-tooltip");
  expect(tip?.textContent).toContain(tencent.subtitle);

  await act(async () => {
    dispatchPointer(sub!, "pointerout");
  });
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
});
