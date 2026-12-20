import { useEffect, useRef } from "react";
import { RuleLinks } from "./automation/RuleLinks";
import { useAutomations } from "./automation/useAutomations";
import { SettingDescription } from "./SettingDescription";
import { RuleSummary } from "../folders/RuleSummary";
import { SmartFiling } from "./filing/SmartFiling";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { useRuleRunner } from "../folders/useRuleRunner";
import { RulePreviewCard } from "../overlays/RuleEditorFooter";
import { useI18n } from "../../i18n";
import { parseBackendError } from "../../services/backendClient";
import { useApp } from "../../state/AppContext";
import { resolveSidebarAccountTitle } from "../../utils/accountDisplay";
import { Icon } from "../common/Icon";
import { ToggleSwitch } from "../common/ModalShell";
import { ProviderIcon } from "../common/ProviderIcon";

export function RulesTab() {
  const { workspace, toastStore } = useApp();
  const { lang, t } = useI18n();
  const tasks = useAutomations().state?.tasks;
  const linked = new Set(
    tasks?.flatMap((task) =>
      task.enabled &&
      task.workflow?.event === "rule_hit" &&
      task.workflow.target
        ? [task.workflow.target]
        : [],
    ),
  );
  const runner = useRuleRunner(linked);
  const review = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (runner.preview) review.current?.scrollIntoView?.({ block: "nearest" });
  }, [runner.preview]);
  return (
    <>
      <section className="settings-card">
        <div className="settings-row">
          <SettingDescription
            heading={t("settings.rulesHeading", {
              count: workspace.rules.length,
            })}
            desc={t("settings.rulesDesc")}
          />
          <Button
            size="sm"
            onClick={() => workspace.setOverlay({ type: "rule-editor" })}
          >
            <Icon name="plus" size={14} /> {t("settings.newRuleBtn")}
          </Button>
        </div>

        {workspace.rules.length === 0 ? (
          <div className="settings-row">
            <SettingDescription
              heading={t("settings.rulesEmptyTitle")}
              desc={t("settings.rulesEmptyDesc")}
            />
          </div>
        ) : (
          workspace.rules.map((rule) => {
            const matchedAcc =
              rule.accountScope !== "all"
                ? workspace.accounts.find((a) => a.id === rule.accountScope)
                : undefined;
            const scopeLabel =
              rule.accountScope === "all"
                ? t("settings.allAccountsBadge")
                : matchedAcc
                  ? resolveSidebarAccountTitle(matchedAcc, lang)
                  : rule.accountScope;
            return (
              <div key={rule.id} className="settings-rule">
                <div className="settings-row">
                  <div className="settings-item-title">
                    <strong className="settings-field-title">
                      {rule.name}
                    </strong>
                    <Badge style={{ display: "inline-flex", gap: 4 }}>
                      {matchedAcc && (
                        <ProviderIcon
                          provider={matchedAcc.provider}
                          size={13}
                        />
                      )}
                      <span>{scopeLabel}</span>
                    </Badge>
                  </div>
                  <div className="settings-actions">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={!rule.enabled || Boolean(runner.busy)}
                      onClick={() =>
                        workspace.setOverlay({
                          type: "settings",
                          tab: "automation",
                          automationSeed: { ruleId: rule.id },
                        })
                      }
                    >
                      <Icon name="zap" size={14} />
                      {t("workflow.ruleLink")}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={
                        Boolean(runner.busy) || runner.preview?.rule === rule
                      }
                      onClick={() => void runner.run(rule)}
                    >
                      {t("settings.runNowBtn")}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        workspace.setOverlay({
                          type: "rule-editor",
                          ruleId: rule.id,
                        })
                      }
                    >
                      {t("common.edit")}
                    </Button>
                    <ToggleSwitch
                      ariaLabel={rule.name}
                      checked={rule.enabled}
                      onChange={() =>
                        void workspace.toggleRule(rule.id).catch((err) =>
                          toastStore.pushToast({
                            tone: "danger",
                            title: t("folders.notSaved"),
                            detail: parseBackendError(err).message,
                          }),
                        )
                      }
                    />
                  </div>
                </div>
                <RuleSummary rule={rule} />
                <RuleLinks tasks={tasks} ruleId={rule.id} />
                {runner.preview?.rule === rule && (
                  <div
                    ref={review}
                    className="filing-review"
                    aria-live="polite"
                  >
                    <RulePreviewCard preview={runner.preview.data} />
                    {rule.enabled && linked.has(rule.id) && (
                      <p className="text-xs text-muted">
                        {t("workflow.ruleRunNote")}
                      </p>
                    )}
                    <div className="folder-actions">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={runner.cancel}
                        disabled={Boolean(runner.busy)}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => void runner.run(rule, true)}
                        disabled={
                          Boolean(runner.busy) || !runner.preview.data.hitCount
                        }
                      >
                        {t("workflow.ruleRun", {
                          count: runner.preview.data.hitCount,
                        })}
                      </Button>
                    </div>
                  </div>
                )}
                <div className="text-xs text-muted">
                  {t("settings.ruleHitsRow", {
                    hits: rule.hitsLast7Days,
                    status: rule.enabled
                      ? t("settings.ruleStatusActive")
                      : t("settings.ruleStatusPaused"),
                  })}
                </div>
              </div>
            );
          })
        )}
      </section>
      <SmartFiling key={workspace.activeProfileId} />
    </>
  );
}
