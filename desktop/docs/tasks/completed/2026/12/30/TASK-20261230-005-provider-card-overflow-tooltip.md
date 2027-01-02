# 优化添加邮箱服务商卡片悬停气泡（移除冗余原生 title 并改为截断按需自定义 Tooltip）

- 状态：Completed
- 对应日期：2026-12-30
- 范围：共享 `Tooltip` 组件按需溢出检测（`onlyWhenTruncated`），以及「添加邮箱账户」服务商卡片（`AddAccountCards.tsx`）的悬停提示体验优化。

## 原始需求

在「添加邮箱账户 → 企业邮箱」等服务商卡片上悬停时，即使副标题（如 `企业微信邮箱 · imap.exmail.qq.com`）已完整展示，仍会在卡片上弹出原生深炭灰系统 `title` 气泡，重复显示副标题并遮挡相邻卡片内容。

## 实际改动

- **Tooltip 定位拆出与溢出按需展示**：新建 [`tooltipPosition.ts`](../../../../../frontend/src/components/common/tooltipPosition.ts) 抽离定位计算与水平溢出判定 `isElementTruncated`（`scrollWidth > clientWidth + 1`）；更新 [`Tooltip.tsx`](../../../../../frontend/src/components/common/Tooltip.tsx) 增加可选属性 `onlyWhenTruncated`，未截断时同步拦截展示（含热切换路径与定时回调二次校验），同时保持单文件 `<= 200` 行。
- **服务商卡片去除原生 `title`**：更新 [`AddAccountCards.tsx`](../../../../../frontend/src/components/onboarding/AddAccountCards.tsx)，移除 `ProviderOptionCard` 按钮上的原生 `title={item.subtitle}`，为 `ProviderOptionCard`、`CustomBalanceCard` 与 `EnterpriseExtraBanners` 的单行截断文本接入 `<Tooltip label={...} onlyWhenTruncated>`。
- **精简添加邮箱侧栏底部脚注**：移除 [`AddAccountSidebar.tsx`](../../../../../frontend/src/components/onboarding/AddAccountSidebar.tsx) 左下角冗余的「授权信息加密保存在当前工作空间。」（`.aam-vault-footnote`）文案，并同步清理 [`add-account-directory.css`](../../../../../frontend/src/styles/add-account-directory.css)、[`add-account-modal.css`](../../../../../frontend/src/styles/add-account-modal.css) 与中英双语 `pickerVaultFootnote` 词条。
- **专项测试**：新增 [`provider-card-tooltip.spec.tsx`](../../../../../frontend/spec/provider-card-tooltip.spec.tsx)，覆盖零原生 `[title]`、未截断不弹窗、实际截断时按需弹出自定义 `.custom-tooltip` 及移出隐藏。

## 验证结果

- `task verify` 全量通过（Go/Prettier 格式检查、ESLint、TypeScript、Vite 开发构建、192 项 Node 测试、135 份 Vitest 文件与 344 项用例、Go `vet`/`test`/开发程序构建）。
- 本地浏览器实景核对（Vite 预览，未启动 Wails 桌面应用）：打开「添加邮箱账户」弹窗检查全部 20 张卡片（含 6 家企业邮箱），确认零原生 `title` 属性、网格行高与对齐无偏移（`61px`）、未截断副标题（`279/279`）不再弹出多余气泡。
- 未验证项：未启动桌面端原生程序。
- 提交状态：已提交至特性分支 `feat/add-account-picker-polish`（实现提交 `9a038899`），并创建指向 `dev` 的 PR。
- 关联文档：[桌面当前状态](../../../../plans/CURRENT.md)
