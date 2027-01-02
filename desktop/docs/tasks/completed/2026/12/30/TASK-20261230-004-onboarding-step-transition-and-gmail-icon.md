# 桌面端首次引导三步滑片虚化转场与 Gmail 图标修复

- 状态：Completed
- 对应日期：2026-12-30
- 范围：桌面端首次启动引导（欢迎 → 连接邮箱 → 点亮 AI）三步切换动效（方案 A：外框定锚 + 内部滑片轻虚化 + 顶部进度滑条联动 + 背景光晕微动），以及共享 `ProviderIcon` 中 Gmail 图标底板撞色与圆角切边修复。

## 原始需求

1. 首次引导第 1 步（欢迎）→ 第 2 步（连接邮箱）→ 第 3 步（点亮 AI）之间缺少切换动画，采用方案 A（外框定锚 + 内部滑片轻虚化 + 顶部滑条联动 + 背景光晕微动）。
2. 检查并修复连接邮箱页及全局复用组件中 Gmail 图标的显示问题。

## 实际改动

- **步进状态机与高度过渡**：新增 [`useStepTransition.ts`](../../../../../frontend/src/components/onboarding/setup/useStepTransition.ts) 管理方向（`fwd`/`back`）、退场层生命周期（`175ms` 卸载、`430ms` 稳定释放合成层）、已到达最高步骤与快速连点防抖；新增 [`useSmoothPanelHeight.ts`](../../../../../frontend/src/components/onboarding/setup/useSmoothPanelHeight.ts) 在切步瞬间平滑过渡右侧卡片外壳高度，结束后还原 `height: auto`。
- **双锚框持久化外壳**：新增 [`SetupStageContext.tsx`](../../../../../frontend/src/components/onboarding/setup/SetupStageContext.tsx) 与 [`SetupStepPanes.tsx`](../../../../../frontend/src/components/onboarding/setup/SetupStepPanes.tsx)，保持左栏 `BrandLogo` 与右栏 `.ob-panel` 卡片外框跨步不重建，通过 Portal 槽位渲染各步标题、正文滚动区、底栏与左侧文案；更新 [`OnboardingScreen.tsx`](../../../../../frontend/src/components/onboarding/OnboardingScreen.tsx)（拆出 [`OnboardingLegalCheckbox.tsx`](../../../../../frontend/src/components/onboarding/OnboardingLegalCheckbox.tsx) 保持单文件 `<= 200` 行）和 [`MailStep.tsx`](../../../../../frontend/src/components/onboarding/setup/MailStep.tsx)，第 3 步 `<Activity>` 等待退场结束后再隐藏以兼顾动画与表单状态保活。
- **顶部滑动胶囊与滑片虚化样式**：升级 [`SetupLayout.tsx`](../../../../../frontend/src/components/onboarding/setup/SetupLayout.tsx) 的 `SetupProgress`，固定状态点消除文字晃动，新增底部连续滑轨与横向平滑滑动胶囊滑条（含中英文切换与 `ResizeObserver` 同步对齐）及点击已到达步骤回跳（未勾选第 1 步协议时仍走原协议拦截）；新增 [`setup-motion.css`](../../../../../frontend/src/components/onboarding/setup/setup-motion.css) 与 [`setup-slide.css`](../../../../../frontend/src/components/onboarding/setup/setup-slide.css) 定义提前对焦浅虚化关键帧（入场前 65% 对焦至 `blur(0px)`）及 `prefers-reduced-motion: reduce` 降级；在 [`pages.css`](../../../../../frontend/src/styles/pages.css) 增加随 `data-step` 微动的纯 GPU 背景光晕层 `.onboarding-mist`。
- **Gmail 图标修复**：修改 [`provider-icon.css`](../../../../../frontend/src/components/common/provider-icon.css)，将 `[data-provider="gmail"]` 从撞色的粉红→浅蓝渐变底与 `--mark-size: 103%` 改为洁净微冷白底板（浅/深双主题分别配微描边）与 `--mark-size: 82%`（紧凑态 `86%`），消除四色 M 撞色发浑与圆角切边。
- **专项测试**：新增 [`onboarding-step-transition.spec.tsx`](../../../../../frontend/spec/onboarding-step-transition.spec.tsx)。

## 验证结果

- `task verify` 全量通过：Go/Prettier 格式检查通过、ESLint 0 错误、`tsc --noEmit` 与 Vite 开发构建通过、192 项 Node 测试与 134 份 Vitest 测试文件（343 项用例）全绿、Go `vet` / `test` / 开发程序构建全绿。
- 浏览器实景验证（本地 Vite 预览，未启动 Wails 桌面应用）：核对第 1/2/3 步切换，左栏 `BrandLogo` 在三步间垂直位置 `brandY=744` 零漂移，顶部滑条在中英文与三步切换下与目标项左缘和宽度 0px 误差，右侧卡片外壳高度平滑过渡并自动释放内联高度，Gmail 图标在 22px 下占比与底板干净无切角，前端无运行时错误。
- 未验证项：未启动桌面端原生程序（按协作规则未明确要求时不启动应用、不做发布包、不创建 Git 提交）。
- 提交状态：已提交至本地 `dev` 分支，实现提交 `bb72c08f`（未推送远端）。
- 关联文档：[桌面当前状态](../../../../plans/CURRENT.md)
