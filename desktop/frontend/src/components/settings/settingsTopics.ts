import type { TranslationKey } from "../../i18n";
import type { AiSettingsSection, McpSettingsSection } from "../../types/ui";
export type { McpSettingsSection } from "../../types/ui";

type Translate = (key: TranslationKey) => string;

export function aiTopics(t: Translate) {
  return {
    model: [
      t("settings.aiByokSection"),
      t("settings.aiAutoSummarizeTitle"),
      t("settings.aiProviderLabel"),
      t("settings.aiApiKeyLabel"),
      "Omni AI",
      "Ollama",
      "OpenAI",
      "DeepSeek",
      "Claude",
      "Gemini",
      "API Key",
      "AI model",
    ],
    memory: [
      t("settings.aiPersonalMemory"),
      t("settings.aiShareChatHistory"),
      t("settings.aiMemoryTab"),
      "Preferences",
      "记忆",
      "偏好",
    ],
    sharing: [
      t("settings.aiPrivacyTab"),
      t("settings.aiSharingTitle"),
      t("settings.aiConfirmEachTimeTitle"),
      t("settings.aiSharingNames"),
      t("settings.aiShareSenderAndAttachments"),
      "Sharing",
    ],
    agents: [
      t("settings.agentGroup"),
      t("agentCopilot.settingsKbTitle"),
      "Codex",
      "WorkBuddy",
      "CodeBuddy",
      "Antigravity",
      "Claude Code",
    ],
    otp: [t("settings.otpGroup"), "OTP", "验证码", "Clairic", "Cloudflare"],
  } satisfies Record<AiSettingsSection, string[]>;
}

export function mcpTopics(t: Translate) {
  return {
    keys: [
      t("access.external"),
      t("access.directory"),
      t("access.filterLabel"),
      "MCP",
      "HTTP API",
      t("mcp.clientsSectionTitle"),
      t("mcp.newKeyPrimaryBtn"),
      t("mcp.authModeLabel"),
      "Access keys",
      "授权",
    ],
    internal: [
      t("access.internal"),
      t("access.sidebar"),
      t("access.background"),
      "Built-in",
    ],
    connect: [t("codexUi.fast"), "Codex", "Claude Code"],
    service: [
      t("mcp.serviceTab"),
      t("mcp.portLabel"),
      t("mcp.endpointRowTitle"),
      "HTTP API",
      "localhost",
    ],
    activity: [
      t("mcp.auditSectionTitle"),
      t("mcp.goToApproveBtn"),
      "日志",
      "Logs",
    ],
  } satisfies Record<McpSettingsSection, string[]>;
}
export function findSection<Id extends string>(
  query: string,
  topics: Record<Id, string[]>,
): Id {
  const needle = query.trim().toLowerCase();
  const sections = Object.keys(topics) as Id[];
  return (
    sections.find((section) =>
      topics[section].some((term) => term.toLowerCase().includes(needle)),
    ) ?? sections[0]
  );
}
