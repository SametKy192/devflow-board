import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2, Video, X } from "lucide-react";
import { boardApi } from "../../api/boardApi";
import { collectEvents, endTime, monthGrid, parseDay, shiftMonth, todayDay } from "../../lib/calendar";
import { useEscape, useFocusTrap } from "../../lib/hooks";
import { BOARD_CHANNEL_ID } from "../../lib/workspace";
import type { BoardTask, Sprint } from "../../types/board";
import type { CalendarEvent, Meeting } from "../../types/calendar";
import type { Channel, User } from "../../types/workspace";

export type NewMeetingFields = Omit<Meeting, "id" | "organizerId">;

interface CalendarViewProps {
  meetings: Meeting[];
  sprints: Sprint[];
  channels: Channel[];
  users: User[];
  me: User;
  onCreateMeeting: (input: NewMeetingFields) => void;
  onDeleteMeeting: (id: string) => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DURATIONS = [15, 30, 45, 60, 90, 120];
const monthFmt = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" });
const KIND_LABEL: Record<CalendarEvent["kind"], string> = {
  meeting: "Meeting",
  due: "Task due",
  "sprint-start": "Sprint",
  "sprint-end": "Sprint"
};

export function CalendarView({ meetings, sprints, channels, users, me, onCreateMeeting, onDeleteMeeting }: CalendarViewProps) {
  const today = todayDay();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState(today);
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [dialogDay, setDialogDay] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    boardApi
      .getTasks({})
      .then((list) => active && setTasks(list))
      .catch(() => active && setTasks([]));
    return () => {
      active = false;
    };
  }, []);

  const events = useMemo(() => collectEvents(meetings, tasks, sprints), [meetings, tasks, sprints]);
  const grid = useMemo(() => monthGrid(month), [month]);
  const agenda = events.get(selected) ?? [];
  const nameOf = (id: string) => users.find((u) => u.id === id)?.name ?? "Unknown";

  function go(delta: number) {
    const next = shiftMonth(month, delta);
    setMonth(next);
    setSelected(`${next}-01`);
  }

  return (
    <div className="calendar">
      <section className="cal-main" aria-label="Calendar">
        <div className="cal-head">
          <h2>{monthFmt.format(parseDay(`${month}-01`))}</h2>
          <div className="cal-nav">
            <button type="button" className="btn btn-ghost" onClick={() => { setMonth(today.slice(0, 7)); setSelected(today); }}>
              Today
            </button>
            <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => go(-1)}>
              <ChevronLeft size={18} />
            </button>
            <button type="button" className="icon-btn" aria-label="Next month" onClick={() => go(1)}>
              <ChevronRight size={18} />
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setDialogDay(selected)}>
              <Plus size={15} aria-hidden="true" /> New meeting
            </button>
          </div>
        </div>

        <div className="cal-grid">
          {WEEKDAYS.map((d) => (
            <div key={d} className="cal-dow">
              {d}
            </div>
          ))}
          {grid.map((day) => {
            const list = events.get(day) ?? [];
            return (
              <button
                key={day}
                type="button"
                className={`cal-cell${day.startsWith(month) ? "" : " outside"}${day === today ? " today" : ""}${day === selected ? " selected" : ""}`}
                aria-pressed={day === selected}
                aria-label={`${dayFmt.format(parseDay(day))}, ${list.length} events`}
                onClick={() => setSelected(day)}
                onDoubleClick={() => setDialogDay(day)}
              >
                <span className="cal-num">{Number(day.slice(8))}</span>
                {list.slice(0, 3).map((e) => (
                  <span key={e.id} className={`cal-chip ${e.kind}`}>
                    {e.time && <b>{e.time}</b>} {e.label}
                  </span>
                ))}
                {list.length > 3 && <span className="cal-more">+{list.length - 3} more</span>}
              </button>
            );
          })}
        </div>
      </section>

      <aside className="cal-agenda" aria-label="Agenda">
        <h2>{dayFmt.format(parseDay(selected))}</h2>
        {agenda.length === 0 && <p className="members-desc">Nothing scheduled.</p>}
        <ul className="agenda-list">
          {agenda.map((e) => {
            const meeting = e.kind === "meeting" ? meetings.find((m) => m.id === e.id) : undefined;
            return (
              <li key={e.id} className={`agenda-item ${e.kind}`}>
                <span className="agenda-kind">{KIND_LABEL[e.kind]}</span>
                <strong>{e.label}</strong>
                {meeting && (
                  <>
                    <span className="agenda-time">
                      <Video size={13} aria-hidden="true" /> {meeting.startTime}–{endTime(meeting.startTime, meeting.durationMin)} · #
                      {channels.find((c) => c.id === meeting.channelId)?.name ?? "channel"}
                    </span>
                    <span className="agenda-time">{meeting.attendeeIds.map(nameOf).join(", ")}</span>
                    {meeting.notes && <span className="agenda-notes">{meeting.notes}</span>}
                    {meeting.organizerId === me.id && (
                      <button type="button" className="icon-btn danger agenda-cancel" aria-label={`Cancel ${meeting.title}`} onClick={() => onDeleteMeeting(meeting.id)}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </aside>

      {dialogDay && (
        <MeetingDialog
          day={dialogDay}
          channels={channels.filter((c) => c.id !== BOARD_CHANNEL_ID && c.memberIds.includes(me.id))}
          me={me}
          onClose={() => setDialogDay(null)}
          onCreate={(input) => {
            onCreateMeeting(input);
            setSelected(input.date);
            setMonth(input.date.slice(0, 7));
          }}
        />
      )}
    </div>
  );
}

interface MeetingDialogProps {
  day: string;
  channels: Channel[];
  me: User;
  onClose: () => void;
  /** Throws a readable Error when the input is invalid. */
  onCreate: (input: NewMeetingFields) => void;
}

function MeetingDialog({ day, channels, me, onClose, onCreate }: MeetingDialogProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(day);
  const [startTime, setStartTime] = useState("10:00");
  const [durationMin, setDurationMin] = useState(30);
  const [channelId, setChannelId] = useState(channels[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  useEscape(true, onClose);
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(modalRef);

  function submit(e: FormEvent) {
    e.preventDefault();
    const channel = channels.find((c) => c.id === channelId);
    try {
      onCreate({ title, date, startTime, durationMin, channelId, notes, attendeeIds: channel?.memberIds ?? [me.id] });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not schedule the meeting.");
    }
  }

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="meeting-title">
        <div className="modal-head">
          <h2 id="meeting-title">New meeting</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <form className="modal-body" onSubmit={submit}>
          <label className="field">
            <span>Title</span>
            <input className="input" autoFocus maxLength={100} placeholder="e.g. Retro" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Date</span>
              <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="field">
              <span>Start</span>
              <input className="input" type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span>Duration</span>
              <select className="select" value={durationMin} onChange={(e) => setDurationMin(Number(e.target.value))}>
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} min
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Channel (invites its members)</span>
              <select className="select" value={channelId} onChange={(e) => setChannelId(e.target.value)}>
                {channels.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Notes</span>
            <textarea className="textarea" rows={2} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!channelId}>
              Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
