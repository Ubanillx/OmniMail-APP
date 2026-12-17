import { useI18n } from "../../../i18n";
import { useApp } from "../../../state/AppContext";
import { Icon } from "../../common/Icon";
import { Button } from "../../ui/button";
import { Switch } from "../../ui/switch";
import {
  localTimestamp,
  newTask,
  taskSummary,
  type Run,
  type Task,
} from "./tasks";
import type { useAutomations } from "./useAutomations";

type Controls = ReturnType<typeof useAutomations>;

export function TaskList({
  tasks,
  runs,
  controls,
}: {
  tasks: Task[];
  runs: Run[];
  controls: Controls;
}) {
  const { t } = useI18n();
  const latest = new Map<string, Run>();
  for (const run of runs)
    if (!latest.has(run.taskId)) latest.set(run.taskId, run);
  if (tasks.length === 0)
    return (
      <div className="automation-templates">
        <strong>{t("automation.template")}</strong>
        {(["brief", "mail"] as const).map((kind) => (
          <Button
            key={kind}
            variant="plain"
            className="automation-row"
            onClick={() => controls.edit(newTask(kind))}
          >
            <Icon name={kind === "mail" ? "mail" : "clock"} size={19} />
            <span className="automation-copy">
              <strong>
                {t(kind === "mail" ? "automation.reply" : "automation.brief")}
              </strong>
              <span>
                {t(
                  kind === "mail"
                    ? "automation.replyNote"
                    : "automation.briefNote",
                )}
              </span>
            </span>
            <Icon name="chevronRight" size={15} />
          </Button>
        ))}
      </div>
    );
  return (
    <div>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          run={latest.get(task.id)}
          controls={controls}
        />
      ))}
    </div>
  );
}

function TaskRow({
  task,
  run,
  controls,
}: {
  task: Task;
  run?: Run;
  controls: Controls;
}) {
  const { t, lang } = useI18n();
  const { workspace } = useApp();
  const { busy, edit, save } = controls;
  const running = run?.status === "running";
  const pending = run?.status === "queued";
  const onceFinished =
    task.cadence === "once" &&
    !task.enabled &&
    Date.parse(task.localDate + "T" + task.localTime) <= controls.loadedAt;
  const detail = [taskSummary(task)];
  if (task.accountId)
    detail.push(
      workspace.accounts.find((a) => a.id === task.accountId)?.email ??
        t("automation.removed"),
    );
  if (running) detail.push(t("automation.running"));
  else if (task.proposedBy) detail.push(t("automation.pending"));
  else if (!task.enabled && !running && !pending)
    detail.push(t(onceFinished ? "automation.ended" : "automation.paused"));
  else if (task.nextAt)
    detail.push(
      t("automation.scheduled", { when: localTimestamp(task.nextAt, lang) }),
    );
  return (
    <div className="automation-row">
      <Icon name={task.cadence === "mail" ? "mail" : "clock"} size={18} />
      <Button
        variant="plain"
        disabled={busy || running}
        className="automation-copy"
        onClick={() => edit(task)}
      >
        <strong>{task.name}</strong>
        <span>{detail.join(" · ")}</span>
      </Button>
      <div className="automation-line">
        {task.proposedBy ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => edit(task)}
            disabled={busy}
          >
            {t("automation.review")}
          </Button>
        ) : running ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={() => controls.stop(run)}
          >
            {t("automation.stop")}
          </Button>
        ) : (
          <>
            {pending ? (
              <span>{t("automation.queued")}</span>
            ) : (
              task.cadence !== "mail" && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => controls.run(task)}
                >
                  {t("automation.runNow")}
                </Button>
              )
            )}
            <Button
              variant="icon"
              disabled={busy}
              aria-label={t("common.edit") + " · " + task.name}
              title={t("common.edit")}
              onClick={() => edit(task)}
            >
              <Icon name="pencil" size={15} />
            </Button>
            <Switch
              checked={task.enabled}
              disabled={busy}
              aria-label={t("automation.switch", { name: task.name })}
              onCheckedChange={(enabled) => {
                if (onceFinished) {
                  edit({ ...task, enabled });
                  return;
                }
                save({ ...task, enabled });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
