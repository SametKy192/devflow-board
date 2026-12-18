import { useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { useEscape, useFocusTrap } from "../lib/hooks";
import { PRIORITIES } from "../lib/priority";
import { BOARD_COLUMNS, type BoardTaskStatus, type CreateTaskPayload, type TaskPriority } from "../types/board";

interface CreateTaskModalProps {
  sprintId: string;
  initialStatus: BoardTaskStatus;
  /** Prefill, e.g. when a task is created from a chat message. */
  initial?: { title?: string; description?: string };
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
}

const POINTS = [1, 2, 3, 5, 8, 13];

export function CreateTaskModal({ sprintId, initialStatus, initial, onClose, onSubmit }: CreateTaskModalProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [status, setStatus] = useState<BoardTaskStatus>(initialStatus);
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [assignee, setAssignee] = useState("Samet");
  const [storyPoints, setStoryPoints] = useState(3);
  const [tagsRaw, setTagsRaw] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEscape(!submitting, onClose);
  const modalRef = useRef<HTMLDivElement>(null);
  useFocusTrap(modalRef);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        sprintId,
        status,
        priority,
        assignee: assignee.trim() || "Unassigned",
        storyPoints,
        tags: tagsRaw.split(",").map((t) => t.trim()).filter(Boolean),
        dueDate: dueDate || undefined
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the task.");
      setSubmitting(false);
    }
  }

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && !submitting && onClose()}>
      <div className="modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="create-title">
        <div className="modal-head">
          <h2 id="create-title">New task</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <label className="field">
            <span>Title</span>
            <input
              className="input"
              autoFocus
              required
              minLength={2}
              maxLength={120}
              placeholder="e.g. Add Redis distributed lock"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              className="textarea"
              rows={3}
              maxLength={1000}
              placeholder="Acceptance criteria or notes"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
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
              <span>Assignee</span>
              <input className="input" maxLength={60} value={assignee} onChange={(e) => setAssignee(e.target.value)} />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Tags (comma-separated)</span>
              <input className="input" placeholder="frontend, ux" value={tagsRaw} onChange={(e) => setTagsRaw(e.target.value)} />
            </label>
            <label className="field">
              <span>Due date</span>
              <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </label>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Creating…" : "Create task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
