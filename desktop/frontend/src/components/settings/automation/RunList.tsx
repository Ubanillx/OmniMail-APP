import { useState } from "react";
import { RunResult } from "./RunResult";
import { useI18n } from "../../../i18n";
import { Icon } from "../../common/Icon";
import { Button } from "../../ui/button";
import { localTimestamp, runState, type Run, type Task } from "./tasks";
import type { useAutomations } from "./useAutomations";

type Controls = ReturnType<typeof useAutomations>;

export function RunList({
  tasks,
  runs,
  controls,
}: {
  tasks: Task[];
  runs: Run[];
  controls: Controls;
}) {
  const { t, lang } = useI18n();
  const [selected, setSelected] = useState<Run>();
  if (selected)
    return <RunResult run={selected} back={() => setSelected(undefined)} />;
  if (!runs.length)
    return <p className="automation-note">{t("automation.noRuns")}</p>;
  const names = new Map(tasks.map((task) => [task.id, task.name]));
  return (
    <div>
      <p className="automation-note">{t("automation.historyNote")}</p>
      {runs.map((run) => (
        <div className="automation-row" key={run.id}>
          <Icon
            name={
              run.status === "completed"
                ? "checkCircle"
                : run.status === "failed"
                  ? "alertCircle"
                  : "clock"
            }
            size={18}
          />
          <div className="automation-copy">
            <strong>{names.get(run.taskId)}</strong>
            {run.subject && <span>{run.subject}</span>}
            <span>
              {[
                localTimestamp(run.queuedAt, lang),
                run.manual && t("automation.manual"),
                runState(run),
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </div>
          {run.status === "running" ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={controls.busy}
              onClick={() => controls.stop(run)}
            >
              {t("automation.stop")}
            </Button>
          ) : run.sessionId ? (
            <Button
              size="sm"
              variant="ghost"
              disabled={controls.busy}
              onClick={() => setSelected(run)}
            >
              {t("automation.result")}
              <Icon name="arrowRight" size={14} />
            </Button>
          ) : (
            run.turnId && <span>{t("automation.deleted")}</span>
          )}
        </div>
      ))}
    </div>
  );
}
