import { useState } from "react";
import { useI18n } from "../../../i18n";
import { Button } from "../../ui/button";
import { Icon } from "../../common/Icon";
import { TaskEditor } from "./TaskEditor";
import { RunList } from "./RunList";
import { TaskList } from "./TaskList";
import { newTask } from "./tasks";
import { useAutomations } from "./useAutomations";
import "./automation.css";

export function AutomationTab({
  sender,
  accountId,
  initialHistory,
  onConnect,
}: {
  sender?: string;
  initialHistory?: boolean;
  accountId?: string;
  onConnect: () => void;
}) {
  const { t } = useI18n();
  const controls = useAutomations(sender, accountId);
  const {
    busy,
    state,
    editing,
    edit,
    save,
    remove,
    error,
    refresh,
    loadError,
  } = controls;
  const [history, setHistory] = useState(Boolean(initialHistory));
  if (editing)
    return (
      <TaskEditor
        key={editing.id}
        initial={editing}
        busy={busy}
        error={error}
        cancel={() => edit()}
        save={(task) => {
          setHistory(false);
          save(task);
        }}
        remove={remove}
      />
    );
  return (
    <section className="automation-tab">
      <div className="automation-tools">
        <div
          role="group"
          className="automation-segments"
          aria-label={t("automation.title")}
        >
          <Button
            variant="plain"
            aria-pressed={!history}
            onClick={() => setHistory(false)}
          >
            {t("automation.tasks")}
          </Button>
          <Button
            variant="plain"
            aria-pressed={history}
            onClick={() => setHistory(true)}
          >
            {t("automation.runs")}
          </Button>
        </div>
        <div className="automation-line">
          {controls.saved && (
            <span className="automation-feedback" role="status">
              {t("automation.saved")}
            </span>
          )}
          <Button
            variant="icon"
            aria-label={t("automation.refresh")}
            disabled={busy}
            onClick={() => void refresh()}
          >
            <Icon name="refresh" size={16} />
          </Button>
          <Button size="sm" disabled={busy} onClick={() => edit(newTask())}>
            <Icon name="plus" size={15} />
            {t("automation.new")}
          </Button>
        </div>
      </div>
      {loadError && (
        <div role="alert">
          {loadError}{" "}
          <Button variant="ghost" size="sm" onClick={() => void refresh()}>
            {t("common.retry")}
          </Button>
        </div>
      )}
      {error && <div role="alert">{error}</div>}
      {!state && !loadError && (
        <span role="status">{t("automation.loading")}</span>
      )}
      {state &&
        (history ? (
          <RunList {...state} controls={controls} />
        ) : (
          <>
            <p className="automation-note">{t("automation.context")}</p>
            <TaskList {...state} controls={controls} />
            <div className="automation-row automation-connect">
              <Icon name="plug" size={18} />
              <div className="automation-copy">
                <strong>{t("automation.plugin")}</strong>
                <span>{t("automation.pluginNote")}</span>
              </div>
              <Button size="sm" variant="secondary" onClick={onConnect}>
                {t("automation.connect")}
              </Button>
            </div>
          </>
        ))}
    </section>
  );
}
