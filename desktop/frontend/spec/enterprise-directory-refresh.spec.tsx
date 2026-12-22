import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useDirectory } from "../src/components/contacts/enterprise/useDirectory";
import { setCurrentLanguage } from "../src/i18n";

const api = vi.hoisted(() => ({ load: vi.fn(), sync: vi.fn() }));
vi.mock("../src/state/AppContext", () => ({
  useApp: () => ({ workspace: { activeProfileId: "p" } }),
}));
vi.mock("../src/services/enterpriseDirectory", () => ({
  enterpriseDirectory: api,
}));

const cache = {
  sourceUrl: "https://example.test/team",
  members: [{ name: "甲", blocked: false }],
  updatedAt: 1,
  revision: 1,
};
let root: Root;
let state: ReturnType<typeof useDirectory>;
function Directory({ id }: { id: string }) {
  state = useDirectory(id);
  return null;
}

beforeEach(() => {
  vi.resetAllMocks();
  setCurrentLanguage("zh-CN");
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  root = createRoot(document.createElement("div"));
});
afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

it("联网失败保留重读后的拦截状态，手动刷新成功后清除错误", async () => {
  api.load.mockResolvedValue({ ...cache, updatedAt: Date.now() });
  api.sync
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(cache);
  await act(async () => root.render(<Directory id="a" />));
  expect(api.sync).not.toHaveBeenCalled();
  api.load.mockResolvedValue({
    ...cache,
    members: [{ name: "甲", blocked: true }],
  });
  await act(async () => state.refresh());
  expect(state.error).toContain("同步失败");
  expect(state.directory?.members?.[0].blocked).toBe(true);
  await act(async () => state.refresh());
  expect(state.error).toBe("");
  expect(state.directory).toEqual(cache);
});

it("切换邮箱后忽略迟到的更新，空名单也能触发首次更新", async () => {
  let resolveSync!: (value: unknown) => void;
  api.sync.mockReturnValueOnce(
    new Promise((resolve) => {
      resolveSync = resolve;
    }),
  );
  api.load.mockResolvedValueOnce({ ...cache, members: null, updatedAt: 0 });
  await act(async () => root.render(<Directory id="a" />));
  expect(api.sync).toHaveBeenCalledWith("p", "a", false);
  expect(state.busy).toBe(true);
  const other = { members: [], revision: 0, updatedAt: 0 };
  api.load.mockResolvedValueOnce(other);
  await act(async () => root.render(<Directory id="b" />));
  await act(async () => resolveSync(cache));
  expect(state.directory).toEqual(other);
  expect(state.busy).toBe(false);
  expect(api.sync).toHaveBeenCalledTimes(1);
});
