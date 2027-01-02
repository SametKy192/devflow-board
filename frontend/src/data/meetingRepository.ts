import { addDays, todayDay } from "../lib/calendar.ts";
import type { Meeting } from "../types/calendar";

const STORAGE_KEY = "devflow-meetings-v1";
const CHANNEL_NAME = "devflow-meetings-sync";
export const MAX_TITLE_LENGTH = 100;

export type NewMeeting = Omit<Meeting, "id">;

/** Storage contract for meetings; a server adapter only has to satisfy this. */
export interface MeetingRepository {
  load(): Meeting[];
  create(input: NewMeeting): Meeting[];
  remove(id: string): Meeting[];
  /** Re-reads storage after another tab changed it. */
  reload(): Meeting[];
  /** Calls `onChange` when another tab changed the meetings; returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void;
}

function seed(): Meeting[] {
  const today = todayDay();
  return [
    { id: "mt1", channelId: "general", title: "Daily standup", date: today, startTime: "10:00", durationMin: 15, organizerId: "u-elif", attendeeIds: ["u-me", "u-can", "u-elif"], notes: "Blockers and plan for the day." },
    { id: "mt2", channelId: "backend", title: "API design review", date: addDays(today, 2), startTime: "14:30", durationMin: 60, organizerId: "u-can", attendeeIds: ["u-me", "u-can", "u-mert"], notes: "" },
    { id: "mt3", channelId: "general", title: "Sprint planning", date: addDays(today, 8), startTime: "11:00", durationMin: 90, organizerId: "u-elif", attendeeIds: ["u-me", "u-elif", "u-can", "u-zeynep"], notes: "Bring estimates." }
  ];
}

const isMeeting = (v: unknown): v is Meeting => {
  const m = v as Meeting | null;
  return !!m && typeof m.id === "string" && typeof m.title === "string" && /^\d{4}-\d{2}-\d{2}$/.test(m.date) && /^\d{2}:\d{2}$/.test(m.startTime) && Array.isArray(m.attendeeIds);
};

let counter = 0;
const newId = () => `mt-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function validateMeeting(input: NewMeeting): NewMeeting {
  const title = input.title.trim();
  if (title.length < 2) throw new Error("Give the meeting a title.");
  if (title.length > MAX_TITLE_LENGTH) throw new Error(`Titles can be at most ${MAX_TITLE_LENGTH} characters.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw new Error("Pick a date.");
  if (!/^\d{2}:\d{2}$/.test(input.startTime)) throw new Error("Pick a start time.");
  if (!(input.durationMin >= 5 && input.durationMin <= 480)) throw new Error("Duration must be between 5 minutes and 8 hours.");
  return { ...input, title, notes: input.notes.trim() };
}

export class LocalMeetingRepository implements MeetingRepository {
  private meetings: Meeting[];
  /** Same-origin tabs talk through this channel; absent where BroadcastChannel is unsupported. */
  private readonly channel: BroadcastChannel | null =
    typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(CHANNEL_NAME);

  constructor() {
    this.meetings = this.read() ?? seed();
  }

  private read(): Meeting[] | null {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      return Array.isArray(parsed) && parsed.every(isMeeting) ? parsed : null;
    } catch {
      return null;
    }
  }

  private commit(next: Meeting[]): Meeting[] {
    this.meetings = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage can be blocked or full; the session keeps working in memory */
    }
    this.channel?.postMessage("changed");
    return next;
  }

  load() {
    return this.meetings;
  }

  reload() {
    this.meetings = this.read() ?? this.meetings;
    return this.meetings;
  }

  subscribe(onChange: () => void): () => void {
    if (!this.channel) return () => {};
    const channel = this.channel;
    const handler = () => onChange();
    channel.addEventListener("message", handler);
    return () => channel.removeEventListener("message", handler);
  }

  create(input: NewMeeting) {
    return this.commit([...this.meetings, { ...validateMeeting(input), id: newId() }]);
  }

  remove(id: string) {
    return this.commit(this.meetings.filter((m) => m.id !== id));
  }
}
