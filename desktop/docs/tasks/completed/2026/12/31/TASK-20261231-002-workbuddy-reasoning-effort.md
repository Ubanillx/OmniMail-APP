# 接入 WorkBuddy 思考强度选择（`--effort`）

- 状态：Completed
- 对应日期：2026-12-31
- 范围：Go 侧 `internal/agentharness`（`codebuddy_models.go`、`codebuddy_turn.go`）与 `services/agent_service_turns.go`；前端 `components/ai/codex/useEffort.ts` 及对应前后端测试。

## 原始需求

在 WorkBuddy 已通过 ACP `session/new` 实时获取各模型 `effortOptions` 的基础上，将思考强度（推理强度）选择接入侧栏输入舱并透传给 `codebuddy --effort <level>`，同时对单档位模型自动隐藏选择器、对非法档位做后端可信边界拦截。

## 实际改动

- **后端白名单与 CLI 透传**：
  - 在 [`codebuddy_models.go`](../../../../../../internal/agentharness/codebuddy_models.go) 新增 `ValidCodeBuddyEffort` 白名单（`minimal / low / medium / high / xhigh / max`），并在 `extractACPEfforts` 中按白名单过滤去重。
  - 更新 [`agent_service_turns.go`](../../../../../../services/agent_service_turns.go) 为 `codebuddy` 放行合法思考强度、拒绝非法值，并保持 `codex` 及其他引擎校验边界不变。
  - 更新 [`codebuddy_turn.go`](../../../../../../internal/agentharness/codebuddy_turn.go) 在 `RunTurn` 复核白名单并在非空时向 CLI 追加 `--effort <level>`（选择默认时不传 `--effort`）。
- **前端选择器联动与持久化**：
  - 更新 [`useEffort.ts`](../../../../../../frontend/src/components/ai/codex/useEffort.ts) 接入 `activeEngine === "codebuddy"`：单档位模型（如仅支持 `high` 的 `hy4std` / `hy4flash`）自动隐藏选择器；多档位模型复用 `EffortPicker` 展示中英本地化档位并按「工作空间 + 模型」持久化到 `localStorage`，切换模型遇到不兼容档位时自动回退默认。
- **测试补齐**：
  - 新增 [`codebuddy_effort_test.go`](../../../../../../internal/agentharness/codebuddy_effort_test.go)、[`agent_codebuddy_effort_test.go`](../../../../../../services/agent_codebuddy_effort_test.go) 与 [`workbuddy-effort.spec.tsx`](../../../../../../frontend/spec/workbuddy-effort.spec.tsx)，并扩充 [`mock_subprocs_test.go`](../../../../../../internal/agentharness/mock_subprocs_test.go)，覆盖非法值拦截、`--effort` 命令行注入、单档隐藏、多档持久化及切模型自动重置。

## 验证结果

- 格式与静态检查：`gofmt -l .`、`prettier --check .`、`eslint .`、`tsc --noEmit`、`vite build --minify false --mode development` 与 `wails3 generate bindings` 均通过；全部改动与新增手写文件均 `<= 200` 行。
- 前端测试：192 项 Node 测试全通；Vitest 全量 137 份文件（348 项用例，含新增 `workbuddy-effort.spec.tsx`）中 136 份并行一次通过，高负载下偶发超时的无关用例 `spec/chat-review-fixes-issue-51.spec.tsx` 单独复跑 2/2 通过（3.23s）。
- Go 测试与构建：`go vet ./...`、`go test ./...`（含 `TestCodeBuddyEffortValidationAndTurnInjection`、`TestCodeBuddyServiceEffortBoundary`）与 `task go:build` 全部通过。
- 未验证项：按规范未启动 Wails 桌面程序、未生成安装包。
- 提交状态：已提交至特性分支 `feat/workbuddy-ui-models-effort`（实现提交 `9a3fb933`），并发起合入 `dev` 的 PR。
- 关联文档：[桌面当前状态](../../../../../plans/CURRENT.md)
