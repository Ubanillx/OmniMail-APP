import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SpaceChoice } from "../src/components/shell/SpaceChoice";
import { WorkspaceMenuActions } from "../src/components/shell/WorkspaceMenuActions";

const setOverlay = vi.fn();
vi.mock("../src/state/AppContext", () => ({
  useApp: () => ({
    workspace: { setOverlay },
    updateStore: { chipVisible: true, buildInfo: { platform: "windows" } },
  }),
}));

let root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  document.body.innerHTML = "<div id='mount'></div>";
  root = createRoot(document.getElementById("mount")!);
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("空间菜单取名称首字，管理列表只显示名称、锁和当前标记", async () => {
  const props = {
    name: "  example",
    current: true,
    locked: true,
    color: "#4179ff",
  };
  await act(async () => root.render(<SpaceChoice {...props} accounts={2} />));
  expect(document.querySelector(".space-symbol")?.textContent).toBe("E");
  expect(document.querySelector(".space-identity small")).not.toBeNull();
  await act(async () => root.render(<SpaceChoice {...props} />));
  expect(
    document.querySelector(".space-symbol, .space-identity small"),
  ).toBeNull();
  expect(document.querySelector(".space-lock")).not.toBeNull();
  expect(document.querySelector(".space-check")).not.toBeNull();
});

it.each([859, 860])(
  "%i 像素可从空间菜单进通用设置，窄窗另有更新入口",
  async (width) => {
    vi.stubGlobal("innerWidth", width);
    const dismiss = vi.fn();
    await act(async () =>
      root.render(
        <WorkspaceMenuActions
          dismiss={dismiss}
          manage={vi.fn()}
          lock={vi.fn()}
        />,
      ),
    );
    const settings =
      document.querySelector<HTMLButtonElement>(".space-settings")!;
    expect(settings.textContent).toContain("Ctrl+,");
    await act(async () => settings.click());
    expect(dismiss).toHaveBeenCalledOnce();
    expect(setOverlay).toHaveBeenCalledWith({
      type: "settings",
      tab: "general",
    });
    const update = document.querySelector<HTMLButtonElement>(".space-update");
    expect(Boolean(update)).toBe(width < 860);
    if (update) {
      await act(async () => update.click());
      expect(setOverlay).toHaveBeenLastCalledWith({
        type: "settings",
        tab: "about",
      });
    }
  },
);
