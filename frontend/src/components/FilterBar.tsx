import { Plus, RefreshCw } from "lucide-react";
import { PRIORITIES } from "../lib/priority";
import type { TaskPriority } from "../types/board";

interface FilterBarProps {
  priority: TaskPriority | "ALL";
  onPriorityChange: (value: TaskPriority | "ALL") => void;
  onOpenCreate: () => void;
  onRefresh: () => void;
}

export function FilterBar({ priority, onPriorityChange, onOpenCreate, onRefresh }: FilterBarProps) {
  return (
    <div className="toolbar">
      <div className="segmented" role="group" aria-label="Filter by priority">
        <button type="button" aria-pressed={priority === "ALL"} onClick={() => onPriorityChange("ALL")}>
          All
        </button>
        {PRIORITIES.map((p) => (
          <button key={p.id} type="button" aria-pressed={priority === p.id} onClick={() => onPriorityChange(p.id)}>
            <span className="dot" style={{ background: p.color }} aria-hidden="true" />
            {p.label}
          </button>
        ))}
      </div>

      <div className="toolbar-group">
        <button type="button" className="btn btn-ghost" onClick={onRefresh}>
          <RefreshCw size={15} aria-hidden="true" />
          <span>Refresh</span>
        </button>
        <button type="button" className="btn btn-primary" onClick={onOpenCreate}>
          <Plus size={16} aria-hidden="true" />
          <span>New task</span>
          <kbd aria-hidden="true">N</kbd>
        </button>
      </div>
    </div>
  );
}
