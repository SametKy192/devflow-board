import type { BoardTask, Sprint } from "../types/board";
import type { CalendarEvent, Meeting } from "../types/calendar";

const pad = (n: number) => String(n).padStart(2, "0");

export const toDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayDay = () => toDay(new Date());

export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day: string, n: number): string {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return toDay(d);
}

/** First day (YYYY-MM-01) of the month `delta` months away from `month` (YYYY-MM). */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

/** Six full weeks (Monday first) that cover `month`, as YYYY-MM-DD strings. */
export function monthGrid(month: string): string[] {
  const first = parseDay(`${month}-01`);
  const offset = (first.getDay() + 6) % 7;
  const start = addDays(`${month}-01`, -offset);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

/** End time of a meeting as HH:MM, capped at 23:59. */
export function endTime(startTime: string, durationMin: number): string {
  const [h, m] = startTime.split(":").map(Number);
  const total = Math.min(h * 60 + m + durationMin, 23 * 60 + 59);
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

export function collectEvents(meetings: Meeting[], tasks: BoardTask[], sprints: Sprint[]): Map<string, CalendarEvent[]> {
  const byDay = new Map<string, CalendarEvent[]>();
  const add = (e: CalendarEvent) => byDay.set(e.date, [...(byDay.get(e.date) ?? []), e]);

  for (const m of meetings) add({ id: m.id, kind: "meeting", date: m.date, label: m.title, time: m.startTime });
  for (const t of tasks) if (t.dueDate) add({ id: t.id, kind: "due", date: t.dueDate, label: t.title });
  for (const s of sprints) {
    add({ id: `${s.id}-start`, kind: "sprint-start", date: s.startDate, label: `${s.name} starts` });
    add({ id: `${s.id}-end`, kind: "sprint-end", date: s.endDate, label: `${s.name} ends` });
  }

  const rank = { meeting: 0, due: 1, "sprint-start": 2, "sprint-end": 3 } as const;
  for (const list of byDay.values()) {
    list.sort((a, b) => rank[a.kind] - rank[b.kind] || (a.time ?? "").localeCompare(b.time ?? ""));
  }
  return byDay;
}
