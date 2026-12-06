import { Kanban } from "lucide-react";
import { isDemoMode } from "../api/boardApi";
import type { BoardSummary, Sprint } from "../types/board";

interface HeaderStatsProps {
  activeSprint?: Sprint;
  summary: BoardSummary | null;
}

export function HeaderStats({ activeSprint, summary }: HeaderStatsProps) {
  const completion = summary?.completionRatePercent ?? 0;
  const demo = isDemoMode();

  return (
    <header className="header-bar">
      <div>
        <div className="brand-title">
          <Kanban size={22} color="#3b82f6" />
          <span>DevFlow Board</span>
          {demo && <span className="count-badge">Demo Mode</span>}
        </div>
        <p className="brand-subtitle">
          {activeSprint
            ? `${activeSprint.name} — ${activeSprint.goal}`
            : "Sprint & Kanban Workspace"}
        </p>
      </div>

      {summary && (
        <div className="stats-strip">
          <div className="stat-pill">
            <div className="stat-label">Tasks</div>
            <div className="stat-value">
              {summary.completedTasks} / {summary.totalTasks}
            </div>
          </div>

          <div className="stat-pill">
            <div className="stat-label">Story Points</div>
            <div className="stat-value">
              {summary.completedStoryPoints} / {summary.totalStoryPoints} pts
            </div>
          </div>

          <div className="stat-pill">
            <div className="stat-label">Sprint Progress ({completion}%)</div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${completion}%` }} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
