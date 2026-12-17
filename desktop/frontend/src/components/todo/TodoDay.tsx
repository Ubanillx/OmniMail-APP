import { AddEventToConversation } from "../ai/references/AddToConversation";
import { useI18n } from "../../i18n";
import { Button } from "../ui/button";
import { Icon } from "../common/Icon";
import { dayKey, eventTime, shiftDay } from "../calendar/calendarDates";
import { eventKey, type CalendarEvent } from "../calendar/calendarEvents";
import { TodoCheck } from "./TodoCheck";

export function TodoDay({
  day,
  rows,
  onPick,
}: {
  day: Date;
  rows: CalendarEvent[];
  onPick: (event: CalendarEvent) => void;
}) {
  const { lang, t } = useI18n();
  const now = new Date();
  const today = dayKey(now) === dayKey(day);
  const name = today
    ? t("calendar.today")
    : dayKey(day) === dayKey(shiftDay(now, 1))
      ? t("calendar.todoTomorrow")
      : new Intl.DateTimeFormat(lang, { weekday: "long" }).format(day);
  return (
    <section className="todo-day">
      <h2 data-today={today}>
        {name}
        <span>
          {new Intl.DateTimeFormat(lang, {
            month: "short",
            day: "numeric",
          }).format(day)}
        </span>
      </h2>
      {rows.map((event) => {
        const overdue =
          !event.completedAtMs &&
          (event.isAllDay
            ? dayKey(new Date(event.endAtMs - 1), true) < dayKey(now)
            : event.endAtMs < now.getTime());
        return (
          <div
            className="todo-row"
            key={eventKey(event)}
            data-done={!!event.completedAtMs}
          >
            <TodoCheck event={event} />
            <Button
              variant="plain"
              className="todo-event"
              title={t("calendar.todoCalendar")}
              onClick={() => onPick(event)}
            >
              <span className="todo-summary">
                <strong>{event.title}</strong>
                {(event.location || event.organizerName) && (
                  <small className="truncate">
                    {[event.organizerName, event.location]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                )}
              </span>
              <span className="todo-time" data-overdue={overdue}>
                {overdue && <span>{t("calendar.todoOverdue")}</span>}
                {event.isAllDay
                  ? t("calendar.allDay")
                  : eventTime(event.startAtMs, event.endAtMs, false, lang)}
              </span>
              <Icon name="chevronRight" size={14} />
            </Button>
            <AddEventToConversation todo event={event} />
          </div>
        );
      })}
    </section>
  );
}
