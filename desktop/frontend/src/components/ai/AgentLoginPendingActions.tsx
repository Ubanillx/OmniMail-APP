import { useState } from "react";
import { useI18n } from "../../i18n";
import { agentApi } from "../../services/backendClient";
import { Button } from "../ui/button";

export function AgentCancelLoginButton({
  loggingIn,
  onCancel,
  className,
}: {
  loggingIn: boolean;
  onCancel?: () => void;
  className?: string;
}) {
  const { t } = useI18n();
  if (!loggingIn || !onCancel) return null;
  return (
    <Button
      variant="secondary"
      size="sm"
      className={className}
      onClick={onCancel}
    >
      {t("agentCopilot.guideCancelLoginBtn")}
    </Button>
  );
}

export function AgentLoginUrlFallback({
  loggingIn,
  authUrl,
}: {
  loggingIn: boolean;
  authUrl?: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  if (!loggingIn || !authUrl) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(authUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // 忽略剪贴板权限拒绝
    }
  };

  return (
    <div className="agent-login-fallback">
      <span className="text-xs text-muted">
        {copied
          ? t("agentCopilot.guideCopiedLoginUrlToast")
          : t("agentCopilot.guideLoginUrlReadyHint")}
      </span>
      <div className="agent-login-fallback-actions">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void agentApi.openExternalUrl(authUrl)}
        >
          {t("agentCopilot.guideOpenBrowserFallbackBtn")}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => void handleCopy()}>
          {t("agentCopilot.guideCopyLoginUrlBtn")}
        </Button>
      </div>
    </div>
  );
}
