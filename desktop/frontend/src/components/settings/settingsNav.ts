import { t as globalT, type TranslationKey } from "../../i18n";
import type { SettingsTabId } from "../../types/settings";
import { aiTopics, mcpTopics } from "./settingsTopics";
import type { IconName } from "../common/Icon";

export interface SettingsNavItem {
  id: SettingsTabId;
  label: string;
  icon: IconName;
  keywords?: string[];
}

export function getSettingsNav(
  translate: (key: TranslationKey) => string = globalT,
): SettingsNavItem[] {
  return [
    {
      id: "general",
      label: translate("settings.navGeneral"),
      icon: "sliders",
      keywords: [
        translate("settings.languageTitle"),
        translate("settings.themeTitle"),
        translate("settings.cornerRadius"),
        translate("settings.appearanceSection"),
        translate("settings.spamTrashPosition"),
        translate("settings.threadOrder"),
        translate("settings.newestFirst"),
        translate("settings.oldestFirst"),
        translate("settings.belowArchive"),
        translate("settings.sidebarBottom"),
        translate("settings.desktopIntegrationSection"),
        translate("settings.densityTitle"),
        "中文",
        "English",
        "Language",
        "Theme",
        "Dark",
        "Light",
        "浅色",
        "深色",
        "外观",
        "主题",
        "语言",
        "通知",
      ],
    },
    { id: "accounts", label: translate("settings.navAccounts"), icon: "mail" },
    {
      id: "sync",
      label: translate("settings.navSync"),
      icon: "refresh",
      keywords: [
        translate("settings.proxyGroup"),
        translate("settings.historyGroup"),
        "proxy",
        "代理",
      ],
    },
    {
      id: "compose",
      label: translate("settings.navCompose"),
      icon: "pencil",
      keywords: [
        translate("settings.composeDisplayMode"),
        translate("settings.composeDisplayPane"),
        translate("settings.composeDisplayPopup"),
      ],
    },
    {
      id: "rules",
      label: translate("settings.navRules"),
      icon: "rule",
      keywords: [translate("mailWorkflow.filing")],
    },
    {
      id: "automation",
      label: translate("automation.title"),
      icon: "zap",
      keywords: [
        "定时",
        "任务",
        "发件人",
        "触发条件",
        "ChatGPT",
        "Codex",
        "trigger",
        "schedule",
        "tasks",
      ],
    },
    {
      id: "auto-reply",
      label: translate("settings.navAutoReply"),
      icon: "autoReply",
    },
    {
      id: "ai",
      label: translate("settings.navAi"),
      icon: "omniAi",
      keywords: Object.values(aiTopics(translate)).flat(),
    },
    {
      id: "translation",
      label: translate("settings.navTranslation"),
      icon: "language",
    },
    {
      id: "mcp",
      label: translate("settings.navMcp"),
      icon: "plug",
      keywords: Object.values(mcpTopics(translate)).flat(),
    },
    { id: "privacy", label: translate("settings.navPrivacy"), icon: "shield" },
    {
      id: "storage",
      label: translate("settings.navStorage"),
      icon: "database",
    },
    {
      id: "shortcuts",
      label: translate("settings.navShortcuts"),
      icon: "keyboard",
    },
    { id: "about", label: translate("settings.navAbout"), icon: "info" },
  ];
}

export const settingsNav: SettingsNavItem[] = getSettingsNav();
