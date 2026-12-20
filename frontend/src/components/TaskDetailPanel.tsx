import { useEffect, useState, type FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import { boardApi } from "../api/boardApi";
import { useEscape } from "../lib/hooks";
import { PRIORITIES } from "../lib/priority";
import {
  BOARD_COLUMNS,
  type BoardTask,
  type BoardTaskStatus,
  type TaskComment,
  type TaskPriority,
  type UpdateTaskPayload
} from "../types/board";
import { Avatar } from "./Avatar";

interface TaskDetailPanelProps {
  task: BoardTask;
  meName: string;
  assigneeOptions: string[];
  onClose: () => void;
  onSave: (taskId: string, patch: UpdateTaskPayload) => Promise<void>;
  onDelete: (taskId: string) => void;
}

const POINTS = [1, 2, 3, 5, 8, 13];
const stampFmt = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

export function TaskDetailPanel({ task, meName, assigneeOptions, onClose, onSave, onDelete }: TaskDetailPanelProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [status, setStatus] = useState<BoardTaskStatus>(task.status);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [assignee, setAssignee] = useState(task.assignee);
  const [storyPoints, setStoryPoints] = useState(task.storyPoints);
  const [tagsRaw, setTagsRaw] = useState(task.tags.join(", "));
  const [dueDate, setDueDate] = useState(task.dueDate ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [comments, setComments] = useState<TaskComment[]>([]);
  const [draft, setDraft] = useState("");
  const [commentError, setCommentError] = useState("");

  // Esc closes the panel; focus goes back to the card that opened it.
  useEscape(true, onClose);
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  // The panel is keyed by task id in App, so state above only needs to follow edits made elsewhere (e.g. a card move).
  useEffect(() => setStatus(task.status), [task.status]);

  useEffect(() => {
    let active = true;
    boardApi
      .getComments(task.id)
      .then((list) => active && setComments(list))
      .catch(() => active && setComments([]));
    return () => {
      active = false;
    };
  }, [task.id]);

  const tags = tagsRaw.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  const dirty =
    title.trim() !== task.title ||
    description.trim() !== task.description ||
    status !== task.status ||
    priority !== task.priority ||
    assignee.trim() !== task.assignee ||
    storyPoints !== task.storyPoints ||
    dueDate !== (task.dueDate ?? "") ||
    tags.join(",") !== task.tags.join(",");

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setError("");
    try {
      await onSave(task.id, { title, description, status, priority, assignee, storyPoints, tags, dueDate });
    } catch (err) {
      setError(errorText(err, "Could not save the task."));
    } finally {
      setSaving(false);
    }
  }

  async function postComment(e: FormEvent) {
    e.preventDefault();
    try {
      const created = await boardApi.addComment(task.id, meName, draft);
      setComments((list) => [...list, created]);
      setDraft("");
      setCommentError("");
    } catch (err) {
      setCommentError(errorText(err, "Could not post the comment."));
    }
  }

  async function removeComment(id: string) {
    try {
      await boardApi.deleteComment(task.id, id);
      setComments((list) => list.filter((c) => c.id !== id));
    } catch (err) {
      setCommentError(errorText(err, "Could not delete the comment."));
    }
  }

  return (
    <aside className="task-panel" aria-label={`Task details: ${task.title}`}>
      <div className="members-head">
        <h2>Task details</h2>
        <button type="button" className="icon-btn" aria-label="Close task details" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <form className="task-form" onSubmit={handleSave}>
        <label className="field">
          <span>Title</span>
          <input className="input" required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>

        <label className="field">
          <span>Description</span>
          <textarea className="textarea" rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Column</span>
            <select className="select" value={status} onChange={(e) => setStatus(e.target.value as BoardTaskStatus)}>
              {BOARD_COLUMNS.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Due date</span>
            <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
        </div>

        <label className="field">
          <span>Assignee</span>
          <input className="input" list="task-assignees" maxLength={60} value={assignee} onChange={(e) => setAssignee(e.target.value)} />
          <datalist id="task-assignees">
            {assigneeOptions.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </label>

        <fieldset className="field">
          <legend>Priority</legend>
          <div className="chip-group">
            {PRIORITIES.map((p) => (
              <button key={p.id} type="button" aria-pressed={priority === p.id} onClick={() => setPriority(p.id)}>
                <p.icon size={14} strokeWidth={2.5} style={{ color: p.color }} aria-hidden="true" />
                {p.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Story points</legend>
          <div className="chip-group">
            {POINTS.map((n) => (
              <button key={n} type="button" aria-pressed={storyPoints === n} onClick={() => setStoryPoints(n)}>
                {n}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>Tags (comma-separated)</span>
          <input className="input" value={tagsRaw} onChange={(e) => setTagsRaw(e.target.value)} />
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="task-form-actions">
          <button type="button" className="btn btn-ghost danger-text" onClick={() => onDelete(task.id)}>
            <Trash2 size={15} aria-hidden="true" /> Delete
          </button>
          <button type="submit" className="btn btn-primary" disabled={!dirty || saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>

      <section className="task-comments" aria-label="Comments">
        <h3>Comments{comments.length > 0 && <span className="count">{comments.length}</span>}</h3>
        {comments.length === 0 && <p className="members-desc">No comments yet.</p>}
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <Avatar name={c.author} />
              <div>
                <header>
                  <strong>{c.author}</strong>
                  <time dateTime={c.createdAtUtc}>{stampFmt.format(new Date(c.createdAtUtc))}</time>
                  {c.author === meName && (
                    <button type="button" className="icon-btn danger" aria-label="Delete comment" onClick={() => void removeComment(c.id)}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </header>
                <p>{c.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <form className="comment-form" onSubmit={postComment}>
          <textarea
            className="textarea"
            rows={2}
            maxLength={1000}
            aria-label="Add a comment"
            placeholder="Add a comment…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          {commentError && (
            <p className="form-error" role="alert">
              {commentError}
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={!draft.trim()}>
            Comment
          </button>
        </form>
      </section>
    </aside>
  );
}
