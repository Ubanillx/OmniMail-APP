import { useState } from "react";
import { useI18n } from "../../../i18n";
import { Icon } from "../../common/Icon";
import { Checkbox } from "../../common/Checkbox";
import { Button } from "../../ui/button";
import { DurationField } from "./DurationField";
import { isMail, canBatch } from "./events";
import type { EditWorkflow } from "./workflow";

export function RunOptions({ w, change }: EditWorkflow) {
  const { t } = useI18n();
  const [open, setOpen] = useState(
    Boolean(w.oncePerMail || w.delay || w.batch),
  );
  const mail = isMail(w);
  return (
    <div className="automation-section">
      <Button
        variant="plain"
        className="automation-options-title"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="settings-field-title">{t("workflow.more")}</span>
        <Icon name={open ? "chevronUp" : "chevronDown"} size={15} />
      </Button>
      {open && (
        <>
          {mail && (
            <Checkbox
              checked={Boolean(w.oncePerMail)}
              ariaLabel={t("workflow.once")}
              onChange={(oncePerMail) => change({ oncePerMail })}
            >
              {t("workflow.once")}
            </Checkbox>
          )}
          <Checkbox
            checked={w.delay !== undefined}
            ariaLabel={t("workflow.delay")}
            onChange={(on) => change({ delay: on ? 15 : undefined })}
          >
            {t("workflow.delay")}
          </Checkbox>
          {w.delay !== undefined && (
            <DurationField
              label={t("workflow.after")}
              minutes={w.delay}
              set={(delay) => change({ delay })}
            />
          )}
          {canBatch(w) && w.semantic === undefined && (
            <Checkbox
              checked={w.batch !== undefined}
              ariaLabel={t("workflow.batch")}
              onChange={(on) => change({ batch: on ? 10 : undefined })}
            >
              {t("workflow.batch")}
            </Checkbox>
          )}
          {w.batch !== undefined && (
            <>
              <DurationField
                label={t("workflow.within")}
                maxMinutes={10080}
                minutes={w.batch}
                set={(batch) => change({ batch })}
              />
              <span className="text-xs text-muted">
                {t("workflow.batchNote")}
              </span>
            </>
          )}
        </>
      )}
    </div>
  );
}
