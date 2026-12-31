import { useState } from "react";
import { useI18n } from "../../i18n";
import type { AgentEngineStatus } from "../../types/agent";
import type {
  AgentCredentialMode,
  CodebuddyAuthMode,
} from "../../types/settings";
import { AsyncActionButton } from "../common/AsyncActionButton";
import { Icon } from "../common/Icon";
import { Button } from "../ui/button";
import {
  AgentCancelLoginButton,
  AgentLoginUrlFallback,
} from "./AgentLoginPendingActions";
import { AgentLogo } from "./AgentLogo";
import { WorkBuddyAuthFields } from "./WorkBuddyAuthFields";

export function AgentSetupGuideCard({
  status,
  credentialMode,
  loggingIn,
  loginAuthUrl = "",
  probing,
  wbAuthMode = "internal",
  wbEndpoint = "",
  onChangeWbAuth,
  onStartLogin,
  onCancelLogin,
  onSwitchReuse,
  onReprobe,
}: {
  status?: AgentEngineStatus;
  credentialMode: AgentCredentialMode;
  loggingIn: boolean;
  loginAuthUrl?: string;
  probing: boolean;
  wbAuthMode?: CodebuddyAuthMode;
  wbEndpoint?: string;
  onChangeWbAuth?: (
    mode: CodebuddyAuthMode,
    endpoint?: string,
  ) => Promise<boolean> | void;
  onStartLogin: () => void;
  onCancelLogin?: () => void;
  onSwitchReuse: () => void;
  onReprobe: () => void;
}) {
  const { t } = useI18n();
  const [draftEndpoint, setDraftEndpoint] = useState(wbEndpoint);
  const [prevEp, setPrevEp] = useState(wbEndpoint);
  if (prevEp !== wbEndpoint) {
    setPrevEp(wbEndpoint);
    setDraftEndpoint(wbEndpoint);
  }

  const name = status?.name || "CLI";
  const isCodex = status?.id === "codex";
  const isWorkBuddy = status?.id === "codebuddy";
  const installed = Boolean(status?.installed);
  const canAutoInstall = !installed && Boolean(status?.canAutoInstall);
  const desktopDetected = !installed && Boolean(status?.desktopDetected);
  const canActionLogin = installed || canAutoInstall;
  const showPrimaryLogin = canActionLogin && !isCodex;
  const showSwitchReuse =
    !loggingIn && installed && credentialMode === "isolated";

  const titleText = installed
    ? isCodex
      ? t("agentCopilot.guideCodexConfigTitle")
      : t("agentCopilot.guideLoginRequiredTitle", { name })
    : desktopDetected
      ? t("agentCopilot.guideDesktopDetectedTitle")
      : t("agentCopilot.guideNotInstalledTitle", { name });

  const descKey = installed
    ? isCodex
      ? "agentCopilot.guideCodexLoginRequiredDesc"
      : "agentCopilot.guideLoginRequiredDesc"
    : canAutoInstall
      ? "agentCopilot.guideAutoInstallDesc"
      : "agentCopilot.guideNotInstalledDesc";

  const handleLoginClick = async () => {
    if (
      isWorkBuddy &&
      wbAuthMode === "selfhosted" &&
      onChangeWbAuth &&
      draftEndpoint.trim() !== wbEndpoint.trim()
    ) {
      const ok = await onChangeWbAuth("selfhosted", draftEndpoint.trim());
      if (ok === false) return;
    }
    onStartLogin();
  };

  return (
    <section className="agent-setup-card">
      <div className="agent-setup-head">
        <span className="agent-setup-badge" aria-hidden="true">
          {status?.id ? (
            <AgentLogo engine={status.id} size={20} />
          ) : (
            <Icon
              name={installed || desktopDetected ? "lock" : "terminal"}
              size={16}
            />
          )}
        </span>
        <div className="agent-setup-copy">
          <h3 className="agent-setup-title">{titleText}</h3>
          <p className="agent-setup-desc">{t(descKey)}</p>
        </div>
      </div>

      {isWorkBuddy && canActionLogin && onChangeWbAuth && (
        <WorkBuddyAuthFields
          authMode={wbAuthMode}
          endpoint={wbEndpoint}
          disabled={loggingIn}
          onChange={(m, ep) => void onChangeWbAuth(m, ep)}
          onDraftChange={setDraftEndpoint}
        />
      )}

      {status?.errorMessage && (
        <div className="agent-setup-error" role="alert">
          {status.errorMessage}
        </div>
      )}

      <div className="agent-setup-actions">
        {showPrimaryLogin && (
          <AsyncActionButton
            status={loggingIn ? "loading" : "idle"}
            variant="primary"
            size="sm"
            className="agent-setup-primary-btn"
            style={{ minWidth: 0 }}
            idleLabel={t(
              canAutoInstall
                ? "agentCopilot.guideAutoInstallBtn"
                : "agentCopilot.guideLoginBtn",
            )}
            loadingLabel={t(
              canAutoInstall
                ? "agentCopilot.guideAutoInstallingBtn"
                : "agentCopilot.guideLoggingInBtn",
            )}
            onClick={() => void handleLoginClick()}
          />
        )}

        <AgentLoginUrlFallback loggingIn={loggingIn} authUrl={loginAuthUrl} />

        <AgentCancelLoginButton
          loggingIn={loggingIn}
          onCancel={onCancelLogin}
          className="agent-setup-cancel-btn"
        />

        {!loggingIn && (
          <div className="agent-setup-secondary-row">
            {showSwitchReuse && (
              <Button
                variant="secondary"
                size="sm"
                className="agent-setup-secondary-btn"
                onClick={onSwitchReuse}
              >
                {t("agentCopilot.guideSwitchReuseBtn")}
              </Button>
            )}
            <Button
              variant={showPrimaryLogin ? "ghost" : "secondary"}
              size="sm"
              className="agent-setup-secondary-btn"
              disabled={probing}
              onClick={onReprobe}
            >
              <Icon name="refresh" size={13} />
              <span>{t("agentCopilot.guideReprobeBtn")}</span>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
