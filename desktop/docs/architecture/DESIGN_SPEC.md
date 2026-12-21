# OmniMail 桌面端设计规范

更新：2026-12-20

## 方向

对标 macOS Setup、Linear、Cursor 与 Raycast 的现代原生桌面客户端引导与工作区体验：全画布居中留白、单栏聚焦决策，去除营销页式宣传卡片与面向开发者的工程路径信息（用户确认）。

## 品牌资产（不动）

- 品牌标志：`desktop/frontend/src/components/common/BrandLogo.tsx`（含浅色 `desktop/frontend/src/assets/brand/logo.svg` 与深色 `desktop/frontend/src/assets/brand/logo-dark.svg` 纸飞机圆角徽标）（用户确认）。
- 品牌名：`OmniMail`，搭配项目既有浅/深双模主色调与无衬线字体体系（用户确认）。

## 语义角色

基础令牌定义在 `desktop/frontend/src/styles/tokens.css`、圆角档位在 `desktop/frontend/src/styles/corners.css`、控件字号与高度在 `desktop/frontend/src/styles/ui.css`。本节只写职责边界，具体色值与像素以令牌文件为准。

- 画布与表面：`--bg-canvas` 用于窗口底板与无外框引导页画布；`--bg-card` 用于一级内容面板与浅色分段激活滑块；`--bg-subtle` 用于浅色分段凹槽与次级按钮悬停态；深色分段控件改为 `--bg-card` 凹槽配更浅的浮起滑块，保持明暗双态一致的前景浮起层级（Agent 推断）。
- 文字与对比：`--text-ink` 用于标题与选中项；`--text-body` 用于正文与次级可点击出口；`--text-secondary` 用于分区标签与辅助说明；`--text-muted` 仅用于最弱提示；14px 以下小字与行内错误提示须满足 `>= 4.5:1` 对比度（Agent 推断）。
- 主色与状态：`--brand-primary` 只用于页面或弹窗的唯一主按钮与外观卡片选中环；`--action-hover` / `--action-pressed` 用于主按钮交互态；`--brand-accent` 用于内联文字链接（深色下提亮至高可读浅蓝）；`--status-danger` / `--status-danger-bg` 用于就地表单校验警示（Agent 推断）。
- 边界与焦点：`--border-default` 用于常规分割线与浅色卡片描边；`--border-strong` 用于深色未选中卡片轮廓、次级出口细竖线分隔与悬停强化；`--focus-ring` 用于键盘焦点环，与当前选中态分开表达（Agent 推断）。
- 字体与排印：正文与界面统一使用 `--font-sans`，仅路径/技术标识用 `--font-mono`；中文协议行及含书名号的连续提示开启 `font-feature-settings: "halt" 1` 消除书名号外多余空隙（Agent 推断）。
- 形状与动效：圆角一律引用 `--corner-*` / `--radius-*` 变量；过渡与入场统一使用 `--dur-instant`、`--dur-fast`、`--dur-emphasis`、`--dur-route-enter` 及 `--ease-standard`、`--ease-spring`，并在 `@media (prefers-reduced-motion: reduce)` 下关闭位移动画（Agent 推断）。

## 可用组件

- 基础控件体系：禁止在业务组件中编写原生 `<button>`、`<select>`、`<input>`、`<label>`（由 `desktop/frontend/eslint.config.mjs` 强制约束），统一从 `desktop/frontend/src/components/ui/button.tsx`、`desktop/frontend/src/components/common/Checkbox.tsx`、`desktop/frontend/src/components/common/CustomSelect.tsx`、`desktop/frontend/src/components/common/Icon.tsx`（Heroicons 24 outline）复用（用户确认）。
- 外壳与浮层：`desktop/frontend/src/components/shell/WindowControls.tsx` 与 `desktop/frontend/src/styles/windows.css`、`desktop/frontend/src/styles/topbar.css` 负责 Windows 11 右上角 46px 贴边三键与 macOS 左侧红绿灯避让；弹窗统一使用 `desktop/frontend/src/components/common/ModalShell.tsx`（用户确认）。
- 偏好与引导组件：`desktop/frontend/src/components/onboarding/OnboardingAppearancePicker.tsx` 提供可视化三态外观预览卡与两段式语言切换；弹窗内多文档切换复用 `desktop/frontend/src/styles/settings-groups.css` 中的 `.settings-choice` 分段样式，避免与底栏蓝色主按钮争抢焦点（Agent 推断）。

## 样板页面

- `desktop/frontend/src/components/onboarding/OnboardingScreen.tsx`（配套 `desktop/frontend/src/styles/pages.css`、`desktop/frontend/src/styles/onboarding-theme-cards.css`、`desktop/frontend/src/styles/onboarding-theme-preview.css`）：桌面端首次启动配置样板页，已通过双模、中英、最小窗口 `960×640` 与就地校验验收（用户确认）。
- `desktop/frontend/src/components/onboarding/LegalDocModal.tsx`：共享条款弹窗样板，支持欢迎页「关闭 + 同意并勾选」与设置页「我已知晓」两种底栏形态（用户确认）。

## 用户取舍

- 2026-12-20：首次启动配置采用主流原生桌面居中单栏结构，去掉左侧营销功能卡、版本号徽章、数据目录路径与“仅供查看”状态条、重复的“可在设置中更改”说明及右上角孤立入口（用户确认）。
- 2026-12-20：外观改用浅色 / 深色 / 跟随系统微缩三栏预览卡，语言改用两段式切换；未勾选协议采用复选框就地持久警示并自动移交焦点（不弹底部 Toast），且在条款弹窗提供「同意并勾选」快捷闭环（用户确认）。

## 不要做

- 不要在首次启动或空态引导页暴露底层路径（如 `%LOCALAPPDATA%`）、“仅供查看”等工程诊断标签、内部默认开关说明或重复版本号（用户确认）。
- 不要在已有卡片容器内继续层层套框；优先使用留白、对齐与细分割线分组，仅对可点击选项卡片和真正需要浮起的浮层加边框（用户确认）。
- 不要在跨平台微缩示意图里混入特定操作系统符号（如在 Windows 窗口内画 macOS 三圆点），微缩分屏预览切缝须对齐真实栏隙，不硬劈中间栏（Agent 推断）。
- 不要用屏幕底边悬浮 Toast 承担当前表单项的必选校验反馈，避免在 `960×640` 最小窗口下遮挡底部操作入口或重复堆叠（Agent 推断）。
- 不要在同一弹窗底栏同时放置两个蓝色主按钮（例如左侧文档切换页签与右侧确认主操作）；页签切换一律使用中性分段样式（Agent 推断）。
