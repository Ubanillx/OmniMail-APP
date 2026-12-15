import { dayKey, eventAnchorDate, shiftDay } from "../calendar/calendarDates";
import {
  eventsOnDay,
  matchesCalendarSearch,
  type CalendarEvent,
} from "../calendar/calendarEvents";

export type TodoFilter = "all" | "open" | "done";
export function canComplete(event: CalendarEvent) {
  return event.method !== "CANCEL" && event.rsvp !== "declined";
}

export function groupTasks(
  items: CalendarEvent[],
  start: Date,
  filter: TodoFilter,
  query: string,
) {
  const key = query.trim().toLowerCase();
  const groups = new Map<string, CalendarEvent[]>();
  const end = shiftDay(start, 7);
  const days = Array.from({ length: 7 }, (_, i) => shiftDay(start, i));
  let done = 0,
    total = 0;
  for (const event of items) {
    if (!canComplete(event)) continue;
    if (key && !matchesCalendarSearch(event, key)) continue;
    const anchor = eventAnchorDate(event);
    const day = anchor < start ? start : anchor;
    if (day >= end || !eventsOnDay([event], day).length) continue;
    total++;
    if (event.completedAtMs) done++;
    if (
      filter !== "all" &&
      (filter === "done") !== Boolean(event.completedAtMs)
    )
      continue;
    const id = dayKey(day);
    const rows = groups.get(id) ?? [];
    rows.push(event);
    groups.set(id, rows);
  }
  return {
    done,
    total,
    groups: days.flatMap((day) => {
      const rows = groups.get(dayKey(day));
      return rows ? [{ day, rows }] : [];
    }),
  };
}
