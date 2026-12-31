import type { TemplateParams, TranslationKey } from "../../i18n";
import type { AgentModelOption } from "../../types/agent";
import {
  computePopoverGeometry,
  type PopoverGeometry,
} from "../common/popoverPosition";

type Translate = (key: TranslationKey, params?: TemplateParams) => string;

export interface AgentModelChoice {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  isCustom?: boolean;
}

const POPOVER_MAX_WIDTH = 312;
const POPOVER_MAX_HEIGHT = 360;

/**
 * 贴合模型触发按钮定位弹层：在智能体侧栏内收敛到侧栏左右边距与顶栏下方，
 * 避免跨过整个输入舱和工具栏悬浮在顶部。
 */
export function computeAgentModelPopoverGeometry(
  triggerEl: HTMLElement,
): PopoverGeometry {
  const pane = triggerEl.closest<HTMLElement>(".agent-copilot-pane");
  const paneRect = pane?.getBoundingClientRect();
  if (pane && paneRect && paneRect.width > 0) {
    const btnRect = triggerEl.getBoundingClientRect();
    const headerRect = pane
      .querySelector<HTMLElement>(".agent-copilot-header")
      ?.getBoundingClientRect();
    const gutter = paneRect.width <= 310 ? 10 : 12;
    const leftEdge = Math.max(10, paneRect.left + gutter);
    const rightEdge = Math.min(window.innerWidth - 10, paneRect.right - gutter);
    const availWidth = Math.max(180, Math.floor(rightEdge - leftEdge));
    const width = Math.min(POPOVER_MAX_WIDTH, availWidth);
    const left = Math.max(leftEdge, Math.min(btnRect.left, rightEdge - width));
    const topLimit = Math.max(16, (headerRect?.bottom ?? paneRect.top) + 10);
    const spaceAbove = btnRect.top - topLimit - 6;
    const spaceBelow = window.innerHeight - 14 - btnRect.bottom - 6;
    const openAbove = spaceAbove >= 160 || spaceAbove >= spaceBelow;
    const maxHeight = Math.max(
      120,
      Math.min(
        POPOVER_MAX_HEIGHT,
        Math.floor(openAbove ? spaceAbove : spaceBelow),
      ),
    );
    return openAbove
      ? {
          side: "top",
          left,
          width,
          maxHeight,
          bottom: window.innerHeight - btnRect.top + 6,
        }
      : {
          side: "bottom",
          left,
          width,
          maxHeight,
          top: btnRect.bottom + 6,
        };
  }

  const geometry = computePopoverGeometry(
    triggerEl,
    POPOVER_MAX_HEIGHT,
    290,
    POPOVER_MAX_HEIGHT,
  );
  if (geometry.width <= POPOVER_MAX_WIDTH) return geometry;
  const r = triggerEl.getBoundingClientRect();
  const alignedRight = Math.abs(geometry.left + geometry.width - r.right) <= 2;
  return {
    ...geometry,
    width: POPOVER_MAX_WIDTH,
    left: alignedRight
      ? Math.max(10, r.right - POPOVER_MAX_WIDTH)
      : geometry.left,
  };
}

export function resolveAgentModelTriggerMeta(
  value: string,
  defaultModel: string,
  models: AgentModelOption[],
  t: Translate,
): { label: string; title: string } {
  const trimmedVal = value.trim();
  const activeKey = trimmedVal || defaultModel.trim();
  const matchedActive = models.find((m) => m.id === activeKey);
  const label = trimmedVal
    ? matchedActive?.label || trimmedVal
    : defaultModel
      ? matchedActive?.label || defaultModel
      : t("agentCopilot.modelAutoShort");
  const title = trimmedVal
    ? `${t("agentCopilot.modelPickerAria")}: ${trimmedVal}`
    : defaultModel
      ? `${t("agentCopilot.modelFollowDefault")} · ${defaultModel}`
      : t("agentCopilot.modelFollowDefault");
  return { label, title };
}

export function buildAgentModelChoices(
  value: string,
  defaultModel: string,
  models: AgentModelOption[],
  search: string,
  t: Translate,
): AgentModelChoice[] {
  const trimmedVal = value.trim();
  const defNorm = defaultModel.trim().toLowerCase();
  // WorkBuddy 默认即 auto 时，「跟随默认设置」与独立 auto 项语义完全重合，省略重复项。
  const dedupAuto = defNorm === "auto" && trimmedVal.toLowerCase() !== "auto";
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const model of models) {
    const label = (model.label || model.id).toLowerCase();
    if (seen.has(label)) duplicates.add(label);
    seen.add(label);
  }
  const base: AgentModelChoice[] = [
    {
      value: "",
      label: t("agentCopilot.modelFollowDefault"),
      sublabel:
        models.find((model) => model.id === defaultModel)?.label ||
        defaultModel ||
        undefined,
    },
  ];
  if (trimmedVal && !models.some((m) => m.id === trimmedVal)) {
    base.push({ value: trimmedVal, label: trimmedVal });
  }
  for (const m of models) {
    if (dedupAuto && m.id.toLowerCase() === "auto") continue;
    const label = m.label || m.id;
    const isDef = m.isDefault || Boolean(defaultModel && m.id === defaultModel);
    base.push({
      value: m.id,
      label,
      sublabel: duplicates.has(label.toLowerCase()) ? m.id : undefined,
      badge: isDef ? t("agentCopilot.modelDefaultBadge") : undefined,
    });
  }
  const rawTrim = search.trim();
  const q = rawTrim.toLowerCase();
  const filtered = q
    ? base.filter((c) =>
        [c.label, c.sublabel, c.value || defaultModel].some((f) =>
          f?.toLowerCase().includes(q),
        ),
      )
    : base;
  const exact = filtered.findIndex(
    (choice) =>
      choice.value.toLowerCase() === q ||
      (!choice.value && dedupAuto && q === "auto"),
  );
  if (exact > 0) filtered.unshift(...filtered.splice(exact, 1));
  const validCustom =
    rawTrim.length > 0 &&
    rawTrim.length <= 128 &&
    !rawTrim.startsWith("-") &&
    exact < 0;
  return validCustom
    ? [
        ...filtered,
        {
          value: rawTrim,
          label: t("agentCopilot.modelUseCustom", { model: rawTrim }),
          isCustom: true,
        },
      ]
    : filtered;
}
