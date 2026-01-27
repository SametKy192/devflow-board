import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  BOARD_COLUMNS,
  type BoardTaskStatus,
  type CreateTaskPayload,
  type TaskPriority
} from "../types/board";

interface CreateTaskModalProps {
  sprintId: string;
  onClose: () => void;
  onSubmit: (payload: CreateTaskPayload) => Promise<void>;
}

export function CreateTaskModal({ sprintId, onClose, onSubmit }: CreateTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<BoardTaskStatus>("Todo");
  const [priority, setPriority] = useState<TaskPriority>("Medium");
  const [assignee, setAssignee] = useState("Samet");
  const [storyPoints, setStoryPoints] = useState(3);
  const [tagsRaw, setTagsRaw] = useState("backend, api");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    try {
      const tags = tagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        sprintId,
        status,
        priority,
        assignee: assignee.trim() || "Unassigned",
        storyPoints,
        tags
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="column-header">
          <h2 style={{ fontSize: "1.05rem" }}>Create Task</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          <label className="form-field">
            <span>Title</span>
            <input
              className="input"
              required
              minLength={2}
              maxLength={120}
              placeholder="e.g. Add Redis distributed lock"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label className="form-field">
            <span>Description</span>
            <textarea
              className="textarea"
              rows={3}
              maxLength={1000}
              placeholder="Acceptance criteria or implementation notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <div className="form-row">
            <label className="form-field">
              <span>Status</span>
              <select
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value as BoardTaskStatus)}
              >
                {BOARD_COLUMNS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Priority</span>
              <select
                className="select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </label>
          </div>

          <div className="form-row">
            <label className="form-field">
              <span>Assignee</span>
              <input
                className="input"
                maxLength={60}
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
              />
            </label>

            <label className="form-field">
              <span>Story Points</span>
              <input
                className="input"
                type="number"
                min={1}
                max={21}
                value={storyPoints}
                onChange={(e) => setStoryPoints(Number(e.target.value) || 1)}
              />
            </label>
          </div>

          <label className="form-field">
            <span>Tags (comma-separated)</span>
            <input
              className="input"
              placeholder="frontend, react, ux"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.6rem", marginTop: "0.25rem" }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
