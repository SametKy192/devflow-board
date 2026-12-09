import { useState } from "react";
import { Inbox, Plus } from "lucide-react";
import type { BoardTask, BoardTaskStatus } from "../types/board";
import { TaskCard } from "./TaskCard";

interface KanbanColumnProps {
  status: BoardTaskStatus;
  label: string;
  accent: string;
  tasks: BoardTask[];
  loading: boolean;
  onDropTask: (taskId: string, targetStatus: BoardTaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
  onAddTask: (status: BoardTaskStatus) => void;
  onOpenTask: (taskId: string) => void;
  selectedTaskId?: string | null;
}

export function KanbanColumn({ status, label, accent, tasks, loading, onDropTask, onDeleteTask, onAddTask, onOpenTask, selectedTaskId }: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <section
      className={`column${isDragOver ? " drag-over" : ""}`}
      aria-label={`${label}, ${tasks.length} tasks`}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (!isDragOver) setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const taskId = e.dataTransfer.getData("text/plain");
        if (taskId) onDropTask(taskId, status);
      }}
    >
      <div className="column-header">
        <div className="column-title">
          <span className="dot" style={{ backgroundColor: accent }} aria-hidden="true" />
          <h2 style={{ font: "inherit" }}>{label}</h2>
          {!loading && <span className="count">{tasks.length}</span>}
        </div>
        <button type="button" className="icon-btn" aria-label={`Add task to ${label}`} title={`Add task to ${label}`} onClick={() => onAddTask(status)}>
          <Plus size={17} />
        </button>
      </div>

      <div className="column-list">
        {loading ? (
          <>
            <div className="skeleton" />
            <div className="skeleton" style={{ height: 80 }} />
          </>
        ) : tasks.length === 0 ? (
          <div className="empty">
            <Inbox size={20} aria-hidden="true" />
            <span>Nothing here yet</span>
            <button type="button" className="empty-link" onClick={() => onAddTask(status)}>
              Add a task
            </button>
          </div>
        ) : (
          tasks.map((task) => <TaskCard key={task.id} task={task} onMove={onDropTask} onDelete={onDeleteTask} onOpen={onOpenTask} selected={task.id === selectedTaskId} />)
        )}
      </div>
    </section>
  );
}
