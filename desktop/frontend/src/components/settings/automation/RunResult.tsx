import { useEffect, useRef, useState } from "react";
import { useI18n } from "../../../i18n";
import { agentApi, parseBackendError } from "../../../services/backendClient";
import { useApp } from "../../../state/AppContext";
import { AiMarkdown } from "../../ai/AiMarkdown";
import { Icon } from "../../common/Icon";
import { Button } from "../../ui/button";
import { localTimestamp, runState, type Run } from "./tasks";

export function RunResult({ run, back }: { run: Run; back: () => void }) {
  const { t, lang } = useI18n();
  const { agentStore, aiStore, workspace } = useApp();
  const [content, setContent] = useState<string>();
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    let stale = false;
    void agentApi
      .getSessionTurns(run.sessionId)
      .then((turns) => {
        if (stale) return;
        const turn = turns.find((item) => item.id === run.turnId);
        setContent(
          turn?.content ||
            turn?.errorMessage ||
            (turn ? runState(run) : t("automation.deleted")),
        );
      })
      .catch((err) => {
        if (!stale) setError(parseBackendError(err).message);
      });
    return () => {
      stale = true;
      alive.current = false;
    };
  }, [run, t]);
  async function open() {
    if (agentStore.runningTurn || agentStore.maintaining) {
      setError(t("automation.busy"));
      return;
    }
    setOpening(true);
    const selected = await agentStore.selectSession(run.sessionId);
    if (!alive.current) return;
    setOpening(false);
    if (!selected) return;
    agentStore.sessionLoad.retry();
    aiStore.setAiOpen(true);
    workspace.setOverlay({ type: "none" });
  }
  return (
    <section>
      <div className="automation-tools">
        <Button variant="ghost" size="sm" onClick={back} disabled={opening}>
          <Icon name="arrowLeft" size={15} />
          {t("automation.runs")}
        </Button>
        {agentStore.activeEngine === "codex" && content && (
          <Button
            variant="secondary"
            size="sm"
            disabled={opening}
            onClick={() => void open()}
          >
            {t("automation.open")}
            <Icon name="arrowRight" size={14} />
          </Button>
        )}
      </div>
      <div className="automation-row">
        <div className="automation-copy">
          {run.subject && <strong>{run.subject}</strong>}
          <span>
            {localTimestamp(run.queuedAt, lang)} · {runState(run)}
          </span>
        </div>
      </div>
      {error && <div role="alert">{error}</div>}
      {content === undefined && !error && (
        <p role="status">{t("automation.loading")}</p>
      )}
      {content && <AiMarkdown text={content} />}
    </section>
  );
}
