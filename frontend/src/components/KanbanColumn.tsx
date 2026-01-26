import { useState } from "react";
import type { BoardTask, BoardTaskStatus } from "../types/board";
import { TaskCard } from "./TaskCard";

interface KanbanColumnProps {
  status: BoardTaskStatus;
  label: string;
  accent: string;
  tasks: BoardTask[];
  onDropTask: (taskId: string, targetStatus: BoardTaskStatus) => void;
  onDeleteTask: (taskId: string) => void;
}

export function KanbanColumn({
  status,
  label,
  accent,
  tasks,
  onDropTask,
  onDeleteTask
}: KanbanColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <section
      className={`column ${isDragOver ? "drag-over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (!isDragOver) setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const taskId = e.dataTransfer.getData("text/plain");
        if (taskId) {
          onDropTask(taskId, status);
        }
      }}
    >
      <div className="column-header">
        <div className="column-title">
          <span className="column-dot" style={{ backgroundColor: accent }} />
          <span>{label}</span>
        </div>
        <span className="count-badge">{tasks.length}</span>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-column">Drop a task here</div>
      ) : (
        tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onMove={onDropTask}
            onDelete={onDeleteTask}
          />
        ))
      )}
    </section>
  );
}
