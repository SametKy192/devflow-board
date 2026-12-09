import { useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Trash2 } from "lucide-react";
import { priorityOf } from "../lib/priority";
import { BOARD_COLUMNS, type BoardTask, type BoardTaskStatus } from "../types/board";
import { Avatar } from "./Avatar";

interface TaskCardProps {
  task: BoardTask;
  onMove: (taskId: string, nextStatus: BoardTaskStatus) => void;
  onDelete: (taskId: string) => void;
  onOpen: (taskId: string) => void;
  selected?: boolean;
}

export function TaskCard({ task, onMove, onDelete, onOpen, selected }: TaskCardProps) {
  const [dragging, setDragging] = useState(false);
  const index = BOARD_COLUMNS.findIndex((c) => c.id === task.status);
  const prev = index > 0 ? BOARD_COLUMNS[index - 1] : null;
  const next = index < BOARD_COLUMNS.length - 1 ? BOARD_COLUMNS[index + 1] : null;
  const prio = priorityOf(task.priority);
  const PrioIcon = prio.icon;

  return (
    <article
      className={`card${dragging ? " dragging" : ""}${task.status === "Done" ? " done" : ""}${selected ? " selected" : ""}`}
      style={{ "--prio": prio.color } as CSSProperties}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        e.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
    >
      <div className="card-top">
        <span className="prio">
          <PrioIcon size={14} strokeWidth={2.5} aria-hidden="true" />
          {prio.label}
        </span>
        <span className="points" title="Story points">
          {task.storyPoints}
        </span>
      </div>

      <h3 className="card-title">
        <button type="button" className="card-open" aria-label={`Open details for ${task.title}`} onClick={() => onOpen(task.id)}>
          {task.title}
        </button>
      </h3>
      {task.description && <p className="card-desc">{task.description}</p>}

      {task.tags.length > 0 && (
        <div className="tags">
          {task.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      )}

      {task.dueDate && (
        <span className={`due${!task.isCompleted && task.dueDate < new Date().toISOString().slice(0, 10) ? " overdue" : ""}`}>
          <CalendarDays size={12} aria-hidden="true" /> {task.dueDate}
        </span>
      )}

      <div className="card-footer">
        <span className="assignee">
          <Avatar name={task.assignee} />
          <span>{task.assignee}</span>
        </span>

        <div className="card-actions">
          {prev && (
            <button
              type="button"
              className="icon-btn"
              aria-label={`Move “${task.title}” to ${prev.label}`}
              title={`Move to ${prev.label}`}
              onClick={() => onMove(task.id, prev.id)}
            >
              <ArrowLeft size={15} />
            </button>
          )}
          {next && (
            <button
              type="button"
              className="icon-btn"
              aria-label={`Move “${task.title}” to ${next.label}`}
              title={`Move to ${next.label}`}
              onClick={() => onMove(task.id, next.id)}
            >
              <ArrowRight size={15} />
            </button>
          )}
          <button
            type="button"
            className="icon-btn danger"
            aria-label={`Delete “${task.title}”`}
            title="Delete task"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </article>
  );
}
