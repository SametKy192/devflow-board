export interface Meeting {
  id: string;
  channelId: string;
  title: string;
  /** Local calendar day, YYYY-MM-DD. */
  date: string;
  /** Local start time, HH:MM. */
  startTime: string;
  durationMin: number;
  organizerId: string;
  attendeeIds: string[];
  notes: string;
}

export type CalendarEventKind = "meeting" | "due" | "sprint-start" | "sprint-end";

export interface CalendarEvent {
  id: string;
  kind: CalendarEventKind;
  date: string;
  label: string;
  /** HH:MM, only meetings have one. */
  time?: string;
}
