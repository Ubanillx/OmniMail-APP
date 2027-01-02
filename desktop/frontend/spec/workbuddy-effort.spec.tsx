import { act, createContext, useContext, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  installResizeObserverStub,
  MOCK_AGENT_ENGINES,
  MOCK_KB_SCAN,
  MOCK_RUNNING_TURN_RESULT,
  setNativeInputValue,
} from "../src/components/ai/agentCopilotTestFixture";
import { AgentCopilotPane } from "../src/components/ai/AgentCopilotPane";
import { INITIAL_SETTINGS } from "../src/data/settingsDefaults";
import { setCurrentLanguage } from "../src/i18n";
import { useAgentStore } from "../src/state/useAgentStore";
import type { AppSettings } from "../src/types/settings";

const TestCtx = createContext<unknown>(null);

const mocks = vi.hoisted(() => ({
  probe: vi.fn(),
  inspectKb: vi.fn(),
  sendTurn: vi.fn(),
  updateSettings: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../src/services/backendClient", () => ({
  agentApi: {
    probeEngines: mocks.probe,
    inspectKnowledgeDirectory: mocks.inspectKb,
    listSessions: vi.fn().mockResolvedValue([]),
    getSessionTurns: vi.fn().mockResolvedValue([]),
    createSession: vi.fn(),
    sendTurn: mocks.sendTurn,
    cancelTurn: vi.fn(),
    pickKnowledgeDirectory: vi.fn(),
    startEngineLogin: vi.fn(),
  },
  profileApi: { updateAppSettings: mocks.updateSettings },
  parseBackendError: (err: unknown) => ({ message: String(err) }),
}));

vi.mock("../src/state/AppContext", () => ({
  useApp: () => useContext(TestCtx),
}));

function WorkBuddyEffortHarness({
  initialModel = "",
}: {
  initialModel?: string;
}) {
  const [settings, setSettings] = useState<AppSettings>({
    ...INITIAL_SETTINGS,
    agentActiveEngine: "codebuddy",
    agentDefaultCliEngine: "codebuddy",
    agentCodebuddyModel: initialModel,
  });
  const applySettingsFromBackend = (patch: Partial<AppSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));
  const agentStore = useAgentStore({
    activeProfileId: "work",
    settings,
    aiOpen: true,
    applySettingsFromBackend,
    pushToast: vi.fn(),
  });
  return (
    <TestCtx.Provider
      value={{
        workspace: {
          screen: "mail",
          activeProfileId: "work",
          settings,
          setOverlay: vi.fn(),
          applySettingsFromBackend,
        },
        agentStore,
        composeStore: { openSavedDraft: vi.fn() },
        mcpStore: { setFocusedApprovalId: vi.fn() },
      }}
    >
      <AgentCopilotPane
        onClose={vi.fn()}
        resize={{
          min: 280,
          max: 640,
          width: 400,
          onResize: vi.fn(),
          onDragging: vi.fn(),
        }}
      />
    </TestCtx.Provider>
  );
}

let root: Root;

beforeEach(() => {
  installResizeObserverStub();
  vi.clearAllMocks();
  localStorage.clear();
  setCurrentLanguage("zh-CN");
  mocks.inspectKb.mockResolvedValue(MOCK_KB_SCAN);
  mocks.sendTurn.mockResolvedValue(MOCK_RUNNING_TURN_RESULT);
  mocks.probe.mockResolvedValue([
    MOCK_AGENT_ENGINES[0],
    {
      ...MOCK_AGENT_ENGINES[1],
      installed: true,
      authenticated: true,
      defaultModel: "hy4std",
      models: [
        { id: "hy4std", label: "Hy4", isDefault: true, efforts: ["high"] },
        { id: "glm-5.4", label: "GLM-5.4", efforts: ["low", "high", "max"] },
        { id: "step-5", label: "Step-5", efforts: ["low", "medium", "high"] },
      ],
    },
  ]);
  document.body.innerHTML = "<div id='mount'></div>";
  root = createRoot(document.getElementById("mount")!);
});

afterEach(async () => {
  await act(async () => root.unmount());
  localStorage.clear();
});

const effortBtn = () =>
  document.querySelector<HTMLButtonElement>('[aria-label="推理强度"]');

async function selectModel(label: string) {
  const trigger = document.querySelector<HTMLButtonElement>(
    ".agent-composer-bar .agent-model-trigger",
  )!;
  await act(async () => trigger.click());
  const option = [
    ...document.querySelectorAll<HTMLButtonElement>('[role="option"]'),
  ].find((el) => el.textContent?.includes(label))!;
  await act(async () => option.click());
}

it("WorkBuddy 单档模型隐藏强度选择器，多档模型支持选择、持久化并在切换模型时自动重置", async () => {
  await act(async () => root.render(<WorkBuddyEffortHarness />));

  // 默认 hy4std 仅支持单档 high，隐藏强度选择器
  expect(effortBtn()).toBeNull();

  // 切到多档模型 GLM-5.4（low / high / max），选择最高档并发送
  await selectModel("GLM-5.4");
  expect(effortBtn()?.textContent).toContain("默认");
  await act(async () => effortBtn()!.click());
  const opts = [
    ...document.querySelectorAll<HTMLButtonElement>('[role="option"]'),
  ];
  expect(opts.map((el) => el.textContent?.trim())).toEqual([
    "默认",
    "低",
    "高",
    "最高",
  ]);
  await act(async () => opts[3].click());
  expect(effortBtn()?.textContent).toContain("最高");

  const textarea = document.querySelector<HTMLTextAreaElement>(
    ".agent-composer-textarea",
  )!;
  await act(async () => setNativeInputValue(textarea, "梳理本周日程"));
  await act(async () =>
    document.querySelector<HTMLButtonElement>(".agent-send-btn")!.click(),
  );
  expect(mocks.sendTurn).toHaveBeenCalledWith(
    expect.objectContaining({
      engine: "codebuddy",
      model: "glm-5.4",
      effort: "max",
    }),
  );

  // 重开侧栏仍记住 GLM-5.4 的最高档
  await act(async () =>
    root.render(<WorkBuddyEffortHarness key="reopen" initialModel="glm-5.4" />),
  );
  expect(effortBtn()?.textContent).toContain("最高");

  // 切换到不支持 max 的 Step-5，自动回退为默认
  await selectModel("Step-5");
  expect(effortBtn()?.textContent).toContain("默认");

  // 切回单档模型 Hy4，再次隐藏强度选择器
  await selectModel("Hy4");
  expect(effortBtn()).toBeNull();
});
