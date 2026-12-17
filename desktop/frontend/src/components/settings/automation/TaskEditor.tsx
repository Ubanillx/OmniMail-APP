import { Label } from "../../ui/label";
import { useState } from "react";
import { useI18n } from "../../../i18n";
import { Icon } from "../../common/Icon";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Textarea } from "../../ui/textarea";
import { MailTrigger, TimeTrigger } from "./TriggerFields";
import { newTask, validateTask, type Task } from "./tasks";

type Props = {
  initial: Task;
  busy: boolean;
  error: string;
  cancel: () => void;
  save: (task: Task) => void;
  remove: (task: Task) => void;
};

export function TaskEditor({
  initial,
  busy,
  error,
  cancel,
  save,
  remove,
}: Props) {
  const { t } = useI18n();
  const [task, setTask] = useState(() => ({
    ...initial,
    enabled: initial.proposedBy ? true : initial.enabled,
  }));
  const [removing, setRemoving] = useState(false);
  const [validation, setValidation] = useState("");
  const patch = (fields: Partial<Task>) => {
    setValidation("");
    setTask((prev) => ({ ...prev, ...fields }));
  };
  const mail = task.cadence === "mail";
  const title = task.proposedBy
    ? t("automation.review")
    : task.id
      ? t("automation.edit")
      : t("automation.new");
  const action = task.proposedBy
    ? t("automation.confirmEnable")
    : task.id
      ? t("common.save")
      : t("automation.saveEnable");
  const submit = () => {
    const issue = validateTask(task);
    setValidation(issue);
    if (!issue) save(task);
  };
  return (
    <section className="automation-editor">
      <div className="automation-line">
        <Button
          variant="icon"
          aria-label={t("common.back")}
          onClick={cancel}
          disabled={busy}
        >
          <Icon name="arrowLeft" size={17} />
        </Button>
        <strong>{title}</strong>
      </div>
      {task.proposedBy && (
        <div className="automation-review">
          <strong>{t("automation.source", { name: task.proposedBy })}</strong>
          <span>{t("automation.reviewNote")}</span>
        </div>
      )}
      <Label className="automation-field">
        {t("automation.name")}
        <Input
          autoFocus
          value={task.name}
          maxLength={80}
          onChange={(e) => patch({ name: e.target.value })}
          placeholder={t("automation.nameHint")}
        />
      </Label>
      <div className="automation-field">
        {t("automation.trigger")}
        <div
          className="automation-segments"
          role="group"
          aria-label={t("automation.trigger")}
        >
          <Button
            variant="plain"
            aria-pressed={!mail}
            onClick={() => {
              if (!mail) return;
              const defaults = newTask();
              patch({
                cadence: "daily",
                localTime: task.localTime || defaults.localTime,
                localDate: task.localDate || defaults.localDate,
              });
            }}
          >
            <Icon name="clock" size={16} />
            {t("automation.time")}
          </Button>
          <Button
            variant="plain"
            aria-pressed={mail}
            onClick={() => patch({ cadence: "mail" })}
          >
            <Icon name="mail" size={16} />
            {t("automation.mail")}
          </Button>
        </div>
      </div>
      {mail ? (
        <MailTrigger task={task} patch={patch} />
      ) : (
        <TimeTrigger task={task} patch={patch} />
      )}
      <p className="automation-note">
        {t(mail ? "automation.mailHint" : "automation.timeHint")}
      </p>
      <Label className="automation-field">
        {t("automation.prompt")}
        <Textarea
          className="input"
          rows={4}
          value={task.prompt}
          maxLength={12000}
          onChange={(e) => patch({ prompt: e.target.value })}
          placeholder={t(
            mail ? "automation.promptMail" : "automation.promptTime",
          )}
        />
      </Label>
      <p className="automation-note">{t("automation.context")}</p>
      {(validation || error) && <div role="alert">{validation || error}</div>}
      {removing ? (
        <div className="automation-actions">
          <span>{t("automation.removeHint", { name: task.name })}</span>
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => setRemoving(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant="destructive"
            disabled={busy}
            onClick={() => remove(task)}
          >
            {t("automation.remove")}
          </Button>
        </div>
      ) : (
        <div className="automation-actions">
          {task.id && (
            <Button
              variant="ghost"
              className="automation-remove"
              disabled={busy}
              onClick={() => setRemoving(true)}
            >
              <Icon name="trash" size={15} />
              {t("automation.remove")}
            </Button>
          )}
          <Button variant="ghost" disabled={busy} onClick={cancel}>
            {t("common.cancel")}
          </Button>
          <Button
            disabled={busy || !task.name.trim() || !task.prompt.trim()}
            onClick={submit}
          >
            {busy ? t("automation.saving") : action}
          </Button>
        </div>
      )}
    </section>
  );
}
