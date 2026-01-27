import { Plus, RefreshCw, Search } from "lucide-react";
import type { Sprint, TaskPriority } from "../types/board";

interface FilterBarProps {
  sprints: Sprint[];
  selectedSprintId: string;
  search: string;
  priority: TaskPriority | "ALL";
  onSelectSprint: (sprintId: string) => void;
  onSearchChange: (value: string) => void;
  onPriorityChange: (value: TaskPriority | "ALL") => void;
  onOpenCreate: () => void;
  onRefresh: () => void;
}

export function FilterBar({
  sprints,
  selectedSprintId,
  search,
  priority,
  onSelectSprint,
  onSearchChange,
  onPriorityChange,
  onOpenCreate,
  onRefresh
}: FilterBarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <select
          className="select"
          aria-label="Sprint"
          value={selectedSprintId}
          onChange={(e) => onSelectSprint(e.target.value)}
        >
          {sprints.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} {s.isActive ? "(Active)" : ""}
            </option>
          ))}
        </select>

        <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <Search
            size={15}
            style={{ position: "absolute", left: "0.65rem", color: "var(--text-muted)" }}
          />
          <input
            className="input"
            style={{ paddingLeft: "2rem", minWidth: "220px" }}
            placeholder="Search title, tag, assignee..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <select
          className="select"
          aria-label="Priority"
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value as TaskPriority | "ALL")}
        >
          <option value="ALL">All Priorities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="toolbar-group">
        <button type="button" className="btn btn-ghost" onClick={onRefresh}>
          <RefreshCw size={15} />
          <span>Refresh</span>
        </button>

        <button type="button" className="btn btn-primary" onClick={onOpenCreate}>
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>
    </div>
  );
}
