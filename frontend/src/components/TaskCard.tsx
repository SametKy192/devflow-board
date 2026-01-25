import { ArrowLeft, ArrowRight, Trash2, User } from "lucide-react";
import { BOARD_COLUMNS, type BoardTask, type BoardTaskStatus } from "../types/board";

interface TaskCardProps {
  task: BoardTask;
  onMove: (taskId: string, nextStatus: BoardTaskStatus) => void;
  onDelete: (taskId: string) => void;
}

export function TaskCard({ task, onMove, onDelete }: TaskCardProps) {
  const columnIndex = BOARD_COLUMNS.findIndex((c) => c.id === task.status);
  const prevStatus = columnIndex > 0 ? BOARD_COLUMNS[columnIndex - 1].id : null;
  const nextStatus =
    columnIndex < BOARD_COLUMNS.length - 1 ? BOARD_COLUMNS[columnIndex + 1].id : null;

  return (
    <article
      className="task-card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        e.dataTransfer.effectAllowed = "move";
      }}
    >
      <div className="task-card-top">
        <span className={`priority-badge priority-${task.priority}`}>{task.priority}</span>
        <span className="count-badge">{task.storyPoints} pts</span>
      </div>

      <h3 className="task-title">{task.title}</h3>
      {task.description && <p className="task-desc">{task.description}</p>}

      {task.tags.length > 0 && (
        <div className="tag-row">
          {task.tags.map((tag) => (
            <span key={tag} className="tag-chip">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="task-footer">
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
          <User size={13} />
          {task.assignee}
        </span>

        <div style={{ display: "inline-flex", alignItems: "center", gap: "0.15rem" }}>
          {prevStatus && (
            <button
              type="button"
              className="icon-btn"
              title={`Move to ${prevStatus}`}
              onClick={() => onMove(task.id, prevStatus)}
            >
              <ArrowLeft size={14} />
            </button>
          )}
          {nextStatus && (
            <button
              type="button"
              className="icon-btn"
              title={`Move to ${nextStatus}`}
              onClick={() => onMove(task.id, nextStatus)}
            >
              <ArrowRight size={14} />
            </button>
          )}
          <button
            type="button"
            className="icon-btn danger"
            title="Delete task"
            onClick={() => onDelete(task.id)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
