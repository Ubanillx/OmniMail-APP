import { useState } from "react";
import { useI18n } from "../../i18n";
import type { CodebuddyAuthMode } from "../../types/settings";
import { CustomSelect, type CustomSelectOption } from "../common/CustomSelect";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

export function WorkBuddyAuthFields({
  authMode,
  endpoint,
  disabled = false,
  compact = false,
  onChange,
  onDraftChange,
}: {
  authMode: CodebuddyAuthMode;
  endpoint: string;
  disabled?: boolean;
  compact?: boolean;
  onChange: (mode: CodebuddyAuthMode, endpoint?: string) => void;
  onDraftChange?: (draft: string) => void;
}) {
  const { t } = useI18n();
  const [draftUrl, setDraftUrl] = useState(endpoint);
  const [prevEndpoint, setPrevEndpoint] = useState(endpoint);
  if (prevEndpoint !== endpoint) {
    setPrevEndpoint(endpoint);
    setDraftUrl(endpoint);
  }

  const options: CustomSelectOption[] = [
    {
      value: "internal",
      label: t("agentCopilot.wbAuthInternal"),
      sublabel: t("agentCopilot.wbAuthInternalSub"),
    },
    {
      value: "selfhosted",
      label: t("agentCopilot.wbAuthSelfhosted"),
      sublabel: t("agentCopilot.wbAuthSelfhostedSub"),
    },
    {
      value: "ioa",
      label: t("agentCopilot.wbAuthIoa"),
      sublabel: t("agentCopilot.wbAuthIoaSub"),
    },
    {
      value: "external",
      label: t("agentCopilot.wbAuthExternal"),
      sublabel: t("agentCopilot.wbAuthExternalSub"),
    },
  ];

  const commitEndpoint = () => {
    const trimmed = draftUrl.trim();
    if (trimmed !== endpoint.trim()) {
      onChange("selfhosted", trimmed);
    }
  };

  return (
    <div className="wb-auth-fields">
      <div className={compact ? "wb-auth-field-inline" : "wb-auth-field-stack"}>
        <Label className="wb-auth-field-label">
          {t("agentCopilot.wbAuthModeLabel")}
        </Label>
        <div className="wb-auth-select-wrap">
          <CustomSelect
            value={authMode}
            options={options}
            compact={true}
            fullWidth={true}
            minMenuWidth={240}
            disabled={disabled}
            ariaLabel={t("agentCopilot.wbAuthModeAria")}
            onChange={(val) => onChange(val as CodebuddyAuthMode)}
          />
        </div>
      </div>

      {authMode === "selfhosted" && (
        <div className="wb-auth-endpoint-row">
          <Input
            type="url"
            className="wb-auth-endpoint-input"
            value={draftUrl}
            disabled={disabled}
            placeholder={t("agentCopilot.wbEndpointPlaceholder")}
            aria-label={t("agentCopilot.wbEndpointPlaceholder")}
            onChange={(e) => {
              setDraftUrl(e.target.value);
              onDraftChange?.(e.target.value);
            }}
            onBlur={commitEndpoint}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitEndpoint();
              }
            }}
          />
          {draftUrl.trim() !== endpoint.trim() && (
            <Button
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={commitEndpoint}
            >
              {t("agentCopilot.wbEndpointSaveBtn")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
