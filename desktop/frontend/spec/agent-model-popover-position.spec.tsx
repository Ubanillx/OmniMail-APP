import { afterEach, describe, expect, it } from "vitest";
import {
  buildAgentModelChoices,
  computeAgentModelPopoverGeometry,
} from "../src/components/ai/agentModelChoices";
import { setCurrentLanguage, t } from "../src/i18n";

function rect(x: number, y: number, w: number, h: number): DOMRect {
  return {
    x,
    y,
    left: x,
    top: y,
    right: x + w,
    bottom: y + h,
    width: w,
    height: h,
    toJSON: () => ({}),
  };
}

function mountSidebarFixture({
  paneLeft,
  paneWidth,
  headerBottom,
  contextBarTop,
  triggerLeft,
  triggerTop,
  triggerWidth,
}: {
  paneLeft: number;
  paneWidth: number;
  headerBottom: number;
  contextBarTop: number;
  triggerLeft: number;
  triggerTop: number;
  triggerWidth: number;
}) {
  const pane = document.createElement("aside");
  pane.className = "agent-copilot-pane";
  pane.getBoundingClientRect = () => rect(paneLeft, 0, paneWidth, 860);

  const header = document.createElement("header");
  header.className = "agent-copilot-header";
  header.getBoundingClientRect = () =>
    rect(paneLeft, 0, paneWidth, headerBottom);

  const footer = document.createElement("div");
  footer.className = "agent-input-footer";

  const contextBar = document.createElement("div");
  contextBar.className = "agent-context-bar";
  contextBar.getBoundingClientRect = () =>
    rect(paneLeft + 12, contextBarTop, paneWidth - 24, 28);

  const trigger = document.createElement("button");
  trigger.className = "agent-model-trigger compact";
  trigger.getBoundingClientRect = () =>
    rect(triggerLeft, triggerTop, triggerWidth, 32);

  footer.append(contextBar, trigger);
  pane.append(header, footer);
  document.body.append(pane);
  return { pane, trigger };
}

describe("computeAgentModelPopoverGeometry 与 WorkBuddy 模型去重", () => {
  const origWidth = window.innerWidth;
  const origHeight = window.innerHeight;

  afterEach(() => {
    document.body.innerHTML = "";
    Object.defineProperty(window, "innerWidth", {
      value: origWidth,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: origHeight,
      configurable: true,
    });
    setCurrentLanguage("zh-CN");
  });

  it("窄侧栏下贴合底部模型按钮正上方展开，不再跳到工具栏上方", () => {
    Object.defineProperty(window, "innerWidth", {
      value: 1440,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: 860,
      configurable: true,
    });
    const { trigger } = mountSidebarFixture({
      paneLeft: 1104,
      paneWidth: 336,
      headerBottom: 46,
      contextBarTop: 650,
      triggerLeft: 1184,
      triggerTop: 804,
      triggerWidth: 136,
    });

    const geo = computeAgentModelPopoverGeometry(trigger);
    expect(geo.side).toBe("top");
    expect(geo.bottom).toBe(860 - 804 + 6);
    expect(geo.width).toBe(312);
    expect(geo.left).toBe(1116);
    expect(geo.maxHeight).toBe(360);
  });

  it("宽侧栏下与模型按钮左缘对齐，且受顶栏底部高度约束", () => {
    Object.defineProperty(window, "innerWidth", {
      value: 1440,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: 340,
      configurable: true,
    });
    const { trigger } = mountSidebarFixture({
      paneLeft: 920,
      paneWidth: 520,
      headerBottom: 46,
      contextBarTop: 140,
      triggerLeft: 1004,
      triggerTop: 286,
      triggerWidth: 136,
    });

    const geo = computeAgentModelPopoverGeometry(trigger);
    expect(geo.side).toBe("top");
    expect(geo.left).toBe(1004);
    expect(geo.width).toBe(312);
    expect(geo.bottom).toBe(340 - 286 + 6);
    expect(geo.maxHeight).toBe(286 - (46 + 10) - 6);
  });

  it("WorkBuddy 默认 auto 时不重复展示第二条 auto，且搜索 auto 不产生伪自定义项", () => {
    setCurrentLanguage("zh-CN");
    const models = [
      { id: "auto", label: "自动选择（auto）", isDefault: true },
      { id: "deepseek-v3-2-volc", label: "DeepSeek V3.2" },
    ];

    const list = buildAgentModelChoices("", "auto", models, "", t);
    expect(list.map((c) => c.value)).toEqual(["", "deepseek-v3-2-volc"]);
    expect(list[0]?.sublabel).toBe("自动选择（auto）");

    const searched = buildAgentModelChoices("", "auto", models, "auto", t);
    expect(searched).toHaveLength(1);
    expect(searched[0]?.value).toBe("");
    expect(searched[0]?.isCustom).toBeFalsy();

    // 具体默认模型（如 Codex）保留独立项，允许显式锁定该模型
    const codexModels = [
      { id: "gpt-5.4", label: "GPT-5.4", isDefault: true },
      { id: "gpt-5.4-mini", label: "GPT-5.4 Mini" },
    ];
    const codexList = buildAgentModelChoices("", "gpt-5.4", codexModels, "", t);
    expect(codexList.map((c) => c.value)).toEqual([
      "",
      "gpt-5.4",
      "gpt-5.4-mini",
    ]);
  });
});
