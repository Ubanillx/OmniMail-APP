import {
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { useState } from "react";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import type { SettingsTabId } from "../../types/settings";
import { Icon } from "../common/Icon";
import { FadeScroll } from "../common/scroll-fade/FadeScroll";
import { AccountsTab } from "./AccountsTab";
import { AiSettingsModeBadge, AiSettingsTab } from "./AiSettingsTab";
import { AutoReplyTab } from "./AutoReplyTab";
import { AutomationTab } from "./automation/AutomationTab";
import { ComposeTab } from "./ComposeTab";
import { GeneralTab } from "./GeneralTab";
import { PrivacyTab } from "./PrivacyTab";
import { RulesTab } from "./RulesTab";
import { SettingsSidebarNav } from "./SettingsSidebarNav";
import { AboutTab, ShortcutsTab } from "./ShortcutsAndAboutTabs";
import { StorageTab } from "./StorageTab";
import { SyncTab } from "./SyncTab";
import { TranslationSettingsTab } from "./TranslationSettingsTab";
import { McpHeaderStatusBadge, McpSettingsTab } from "./mcp/McpSettingsTab";
import { getSettingsNav } from "./settingsNav";

export function SettingsModal({
  initialTab,
  initialAccountId,
  automationSender,
  automationHistory,
  focusProxy,
}: {
  initialTab: SettingsTabId;
  initialAccountId?: string;
  automationSender?: string;
  automationHistory?: boolean;
  focusProxy?: boolean;
}) {
  const { workspace } = useApp();
  const { t } = useI18n();
  const [tab, setTab] = useState<SettingsTabId>(
    initialTab === "account-detail" ? "accounts" : initialTab,
  );
  const [accountId, setAccountId] = useState<string | undefined>(
    initialAccountId,
  );
  const [aiTarget, setAiTarget] = useState<"otp" | "model">();
  const [sender, setSender] = useState(automationSender);
  const [query, setQuery] = useState("");
  const navItems = getSettingsNav(t);
  const visibleTabs = navItems.filter((item) =>
    [item.label, ...(item.keywords ?? [])].some((label) =>
      label.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  const activeMeta = navItems.find((item) => item.id === tab) ?? navItems[0];

  const renderTabBody = () => {
    switch (tab) {
      case "general":
        return <GeneralTab />;
      case "accounts":
      case "account-detail":
        return (
          <AccountsTab
            selectedAccountId={accountId}
            focusProxy={focusProxy}
            onSelectAccount={(id) => setAccountId(id)}
          />
        );
      case "sync":
        return <SyncTab focusProxy={focusProxy} />;
      case "compose":
        return <ComposeTab />;
      case "rules":
        return <RulesTab />;
      case "automation":
        return (
          <AutomationTab
            key={workspace.activeProfileId}
            sender={sender}
            initialHistory={automationHistory}
            accountId={initialAccountId}
            onConnect={() => {
              setSender(undefined);
              setTab("mcp");
            }}
          />
        );
      case "auto-reply":
        return <AutoReplyTab />;
      case "ai":
        return <AiSettingsTab initialSection={aiTarget} />;
      case "translation":
        return (
          <TranslationSettingsTab
            onOpenAi={() => {
              setAiTarget("model");
              setTab("ai");
            }}
          />
        );
      case "mcp":
        return <McpSettingsTab />;
      case "privacy":
        return (
          <PrivacyTab
            openOtp={() => {
              setAiTarget("otp");
              setTab("ai");
              requestAnimationFrame(() =>
                document
                  .getElementById("otp-settings")
                  ?.scrollIntoView({ block: "start" }),
              );
            }}
          />
        );
      case "storage":
        return <StorageTab />;
      case "shortcuts":
        return <ShortcutsTab />;
      case "about":
        return <AboutTab />;
    }
  };

  return (
    <DialogOverlay onDismiss={() => workspace.setOverlay({ type: "none" })}>
      <DialogContent
        className="settings-shell"
        aria-label={t("settings.modalAria")}
      >
        <SettingsSidebarNav
          tab={tab}
          query={query}
          visibleTabs={visibleTabs}
          onQueryChange={setQuery}
          onSelectTab={(nextTab) => {
            setSender(undefined);
            setAiTarget(undefined);
            setTab(nextTab);
            if (nextTab !== "accounts") setAccountId(undefined);
          }}
        />

        <section className="settings-content">
          <DialogHeader>
            <div style={{ minWidth: 0 }}>
              <div className="row" style={{ gap: 8 }}>
                <DialogTitle className="truncate">
                  {activeMeta.label}
                </DialogTitle>
                {tab === "ai" && <AiSettingsModeBadge />}
                {tab === "mcp" && <McpHeaderStatusBadge />}
              </div>
            </div>
            <div className="row" style={{ gap: 8, flexShrink: 0 }}>
              <Button
                variant="iconOutline"
                style={{ width: 30, height: 30, flexShrink: 0 }}
                aria-label={t("settings.closeSettingsAria")}
                onClick={() => workspace.setOverlay({ type: "none" })}
              >
                <Icon name="x" size={14} />
              </Button>
            </div>
          </DialogHeader>
          <FadeScroll key={tab} className="modal-body" label={activeMeta.label}>
            <div className="settings-tab-stage">{renderTabBody()}</div>
          </FadeScroll>
        </section>
      </DialogContent>
    </DialogOverlay>
  );
}
