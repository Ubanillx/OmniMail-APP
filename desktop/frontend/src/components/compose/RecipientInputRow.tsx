import { RecipientSuggestions } from "./RecipientSuggestions";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { useI18n } from "../../i18n";
import { useApp } from "../../state/AppContext";
import {
  recipientValue,
  isValidEmailToken,
  type RecipientField,
} from "../contacts/enterprise/recipients";
import { useRecipientSuggestions } from "../contacts/enterprise/useRecipientSuggestions";
import { supportsDirectory } from "../contacts/enterprise/mailbox";
import { isWailsDesktop } from "../../state/storageHelpers";
import type { ContactItem } from "../../types/workspace";
import { Icon } from "../common/Icon";
import { Tooltip } from "../common/Tooltip";

export function RecipientInputRow({
  field,
  label,
  values,
  contacts,
  onChange,
  trailing,
}: {
  field: RecipientField;
  label: string;
  values: string[];
  contacts: ContactItem[];
  onChange: (next: string[]) => void;
  trailing?: React.ReactNode;
}) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const { workspace, composeStore } = useApp();
  const draft = composeStore.draft;
  const canPick =
    draft &&
    isWailsDesktop() &&
    workspace.accounts?.some(
      (a) => a.id === draft.accountId && supportsDirectory(a),
    );
  const openDirectory = () => {
    if (draft && canPick)
      workspace.setOverlay({
        type: "enterprise-directory",
        draftId: draft.id,
        field,
      });
  };
  const query = text.trim().toLowerCase();
  const recipients = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const list = recipients.current;
    if (list && document.activeElement === list.querySelector("input")) {
      list.scrollTop = list.scrollHeight;
    }
  }, [values.length]);

  const suggestions = useRecipientSuggestions(
    workspace.activeProfileId,
    canPick ? draft.accountId : "",
    query,
    contacts,
    draft ? [...draft.to, ...draft.cc, ...draft.bcc] : values,
  );
  const menuId = useId();
  const [highlight, setHighlight] = useState(-1);
  const active = highlight < suggestions.length ? highlight : -1;
  const picker = t("enterprise.picker", { field: label });

  const commitValue = (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    if (!values.includes(clean)) onChange([...values, clean]);
    setHighlight(-1);
    setText("");
  };

  return (
    <div className="compose-row" style={{ position: "relative" }}>
      {canPick ? (
        <Button
          variant="plain"
          className="compose-row-label ed-open"
          title={picker}
          onClick={openDirectory}
        >
          {label}
        </Button>
      ) : (
        <span className="compose-row-label">{label}</span>
      )}
      <div className="recipient-chips" ref={recipients}>
        {values.map((token) => {
          const invalid = !isValidEmailToken(token);
          return (
            <Tooltip
              key={token}
              label={invalid ? t("compose.invalidEmailTip") : token}
              placement="top"
            >
              <span className={`recipient-chip${invalid ? " invalid" : ""}`}>
                <span>{token}</span>
                <Button
                  variant="plain"
                  aria-label={t("compose.removeRecipientAria", { token })}
                  onClick={() => onChange(values.filter((v) => v !== token))}
                >
                  <Icon name="x" size={12} />
                </Button>
              </span>
            </Tooltip>
          );
        })}
        <Input
          variant="plain"
          type="text"
          value={text}
          role="combobox"
          aria-label={label}
          aria-expanded={suggestions.length > 0}
          aria-autocomplete="list"
          aria-controls={suggestions.length ? menuId : undefined}
          aria-activedescendant={
            active >= 0 ? menuId + "-" + active : undefined
          }
          onChange={(e) => {
            setText(e.target.value);
            setHighlight(-1);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (
              suggestions.length &&
              (e.key === "ArrowDown" || e.key === "ArrowUp")
            ) {
              e.preventDefault();
              const last = suggestions.length - 1;
              if (e.key === "ArrowDown")
                setHighlight(active === last ? 0 : active + 1);
              else setHighlight(active <= 0 ? last : active - 1);
            } else if (
              suggestions.length &&
              e.key === "Enter" &&
              (active >= 0 || !isValidEmailToken(text))
            ) {
              e.preventDefault();
              commitValue(recipientValue(suggestions[Math.max(0, active)]));
            } else if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commitValue(text);
            } else if (e.key === "Backspace" && !text && values.length > 0) {
              onChange(values.slice(0, -1));
            }
          }}
          onBlur={() => {
            if (text.trim()) commitValue(text);
          }}
          placeholder={t("compose.recipientPlaceholder")}
          style={{
            flex: 1,
            minWidth: 140,
            border: "none",
            background: "transparent",
            outline: "none",
            color: "var(--text-ink)",
            fontSize: 13,
          }}
        />
      </div>
      {canPick && (
        <Button
          variant="icon"
          aria-label={picker}
          title={picker}
          onClick={openDirectory}
        >
          <Icon name="users" size={15} />
        </Button>
      )}
      {trailing}

      {suggestions.length > 0 && (
        <RecipientSuggestions
          anchor={recipients}
          id={menuId}
          items={suggestions}
          index={active}
          select={commitValue}
        />
      )}
    </div>
  );
}
