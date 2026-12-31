# 优化智能体引导卡布局、模型弹层定位与 WorkBuddy 实时模型发现

- 状态：Completed
- 对应日期：2026-12-31
- 范围：桌面端智能体侧栏 `AgentSetupGuideCard`、`WorkBuddyAuthFields`、`AgentLoginPendingActions`、`LocalAgentEngineRow`、`AgentModelPicker`、`agentModelChoices`、样式及中英双语词条；Go 侧 `internal/agentharness` 的 WorkBuddy / CodeBuddy ACP 实时模型发现与对应测试。

## 原始需求

1. 优化智能体侧栏 WorkBuddy 连接组件引导卡在窄宽度下的布局与安装/登录中态视觉层次（消除双重外边距挤压、账号环境文案截断、按钮乱折行与进行中态全灰无 Spinner 问题）。
2. 修复输入舱底部点击模型选择按钮时，模型列表弹层锚定在顶部 `.agent-context-bar` 上方导致与触发按钮脱节、水平对齐跑偏的问题，并消除 WorkBuddy 默认 `auto` 时前两项语义重复。
3. 修复 WorkBuddy 模型列表硬编码过时模型（含已下线/不支持的 `glm-5.1` 导致国内环境切换后报 `400 the reasoning effort value is not supported by the current model`），改为调用 ACP `session/new` 接口动态获取当前账号与环境实际可用模型。

## 实际改动

- **引导卡与账号环境表单重构**：
  - 新建 [`agent-setup-guide.css`](../../../../../../frontend/src/styles/agent-setup-guide.css) 并在 [`assistant.css`](../../../../../../frontend/src/styles/groups/assistant.css) 引入，去掉与外层 `FadeScroll.ai-scroll` 重复的 `margin: 10px 12px`，梳理品牌徽标头部、可换行标题、错误横幅、分层动作区与登录链接兜底区样式。
  - 更新 [`AgentSetupGuideCard.tsx`](../../../../../../frontend/src/components/ai/AgentSetupGuideCard.tsx)、[`AgentLoginPendingActions.tsx`](../../../../../../frontend/src/components/ai/AgentLoginPendingActions.tsx) 与 [`LocalAgentEngineRow.tsx`](../../../../../../frontend/src/components/settings/ai/LocalAgentEngineRow.tsx)：引导卡头部改用引擎品牌 `AgentLogo`；安装/登录主按钮升级为 `AsyncActionButton`（保留品牌色 loading 进度态与旋转指示器）；侧栏 `loggingIn` 期间隐藏「重新检测」并清晰呈现「取消」按钮与登录链接兜底区。
  - 更新 [`WorkBuddyAuthFields.tsx`](../../../../../../frontend/src/components/ai/WorkBuddyAuthFields.tsx) 及中英双语 [`zh/agentCopilot.ts`](../../../../../../frontend/src/i18n/zh/agentCopilot.ts) / [`en/agentCopilot.ts`](../../../../../../frontend/src/i18n/en/agentCopilot.ts)：将账号环境选项拆分为精简 `label` + 菜单说明 `sublabel`，侧栏卡片采用标签置顶的垂直堆叠布局，设置页保留紧凑横排。
- **模型选择弹层定位修复与去重**：
  - 在 [`agentModelChoices.ts`](../../../../../../frontend/src/components/ai/agentModelChoices.ts) 新增纯函数 `computeAgentModelPopoverGeometry`，供 [`AgentModelPicker.tsx`](../../../../../../frontend/src/components/ai/AgentModelPicker.tsx) 贴合模型触发按钮正上方 `6px` 展开，并按 `.agent-copilot-pane` 宽度与 `.agent-copilot-header` 底部边界自动收敛；同时在 `defaultModel === "auto"` 且未显式锁定 `auto` 时省略重复的第二条 `auto` 选项。
- **WorkBuddy ACP 实时模型发现**：
  - 新建 [`codebuddy_models.go`](../../../../../../internal/agentharness/codebuddy_models.go) 解析 ACP `session/new` 返回的 `models.availableModels` / `models.currentModelId`（兼容 `configOptions[id=model]` 回退）及各模型 `effortOptions`，并在未返回实时目录时仅读取本地 `settings.json` 显式默认配置；删除 [`model_discovery.go`](../../../../../../internal/agentharness/model_discovery.go) 中写死的过时模型预设清单。
  - 更新 [`codebuddy_acp.go`](../../../../../../internal/agentharness/codebuddy_acp.go) 与 [`codebuddy_driver.go`](../../../../../../internal/agentharness/codebuddy_driver.go) 在 `Probe` 既有 ACP 握手中直接带回实时模型列表，并将冷启动 ACP 探测超时放宽至 `15s`。
- **测试补齐与更新**：
  - 新增 [`agent-model-popover-position.spec.tsx`](../../../../../../frontend/spec/agent-model-popover-position.spec.tsx) 与 [`codebuddy_models_test.go`](../../../../../../internal/agentharness/codebuddy_models_test.go)，更新 [`workbuddy-enterprise-auth.spec.tsx`](../../../../../../frontend/spec/workbuddy-enterprise-auth.spec.tsx)、[`workbuddy-login-fallback.spec.tsx`](../../../../../../frontend/spec/workbuddy-login-fallback.spec.tsx)、[`agent-connection.spec.tsx`](../../../../../../frontend/spec/agent-connection.spec.tsx)、[`codebuddy_enterprise_test.go`](../../../../../../internal/agentharness/codebuddy_enterprise_test.go) 与 [`drivers_test.go`](../../../../../../internal/agentharness/drivers_test.go)。

## 验证结果

- 格式与静态检查：`gofmt -l .`、`prettier --check .`、`eslint .`、`tsc --noEmit`、`vite build --minify false --mode development` 与 `wails3 generate bindings` 均通过；全部改动与新增手写源码文件均 `<= 200` 行。
- 前端测试：192 项 Node 测试全通；Vitest 全量 136 份文件（347 项用例）中 135 份并行一次通过，高负载下偶发超时的无关用例 `spec/chat-review-fixes-issue-51.spec.tsx` 单独复跑 2/2 通过（3.28s）。
- Go 测试与构建：`go vet ./...`、`go test ./...`（含 `omnimail`、`internal/agentharness`、`services`）及 `task go:build` 全部通过；本机实测 `codebuddy --acp` `session/new` 返回 18 个国内实时可用模型，免费模型 `hy4flash-free` 实测调用返回正常。
- 未验证项：按规范未启动 Wails 桌面应用程序、未生成安装包。
- 提交状态：已分次提交至特性分支 `feat/workbuddy-ui-models-effort`（实现提交 `54231495`、`3b45ae74`、`709cfe50`），并发起合入 `dev` 的 PR。
- 关联文档：[桌面当前状态](../../../../../plans/CURRENT.md)
