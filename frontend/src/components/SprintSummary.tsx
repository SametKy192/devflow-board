import { CalendarRange, ChevronDown, Flag } from "lucide-react";
import { BOARD_COLUMNS, type BoardSummary, type Sprint } from "../types/board";

interface SprintSummaryProps {
  sprints: Sprint[];
  selectedSprintId: string;
  activeSprint?: Sprint;
  summary: BoardSummary | null;
  onSelectSprint: (sprintId: string) => void;
}

const DAY_MS = 86_400_000;
const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

function sprintState(sprint: Sprint): { label: string; tone: "good" | "neutral" } {
  const now = Date.now();
  const start = Date.parse(sprint.startDate);
  const end = Date.parse(sprint.endDate) + DAY_MS;
  if (now < start) return { label: `Starts in ${Math.ceil((start - now) / DAY_MS)} days`, tone: "neutral" };
  if (now >= end) return { label: "Ended", tone: "neutral" };
  return { label: `${Math.ceil((end - now) / DAY_MS)} days left`, tone: "good" };
}

export function SprintSummary({ sprints, selectedSprintId, activeSprint, summary, onSelectSprint }: SprintSummaryProps) {
  const total = summary?.totalTasks ?? 0;
  const state = activeSprint ? sprintState(activeSprint) : null;

  return (
    <section className="summary" aria-label="Sprint summary">
      <div>
        <div className="sprint-select-wrap">
          <span className="sprint-title">{activeSprint?.name ?? "Select a sprint"}</span>
          <select
            className="sprint-select"
            aria-label="Sprint"
            value={selectedSprintId}
            onChange={(e) => onSelectSprint(e.target.value)}
          >
            {sprints.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </div>

        {activeSprint && (
          <div className="sprint-meta">
            <span className="meta-item">
              <CalendarRange size={14} aria-hidden="true" />
              {fmt.format(Date.parse(activeSprint.startDate))} – {fmt.format(Date.parse(activeSprint.endDate))}
            </span>
            {state && <span className={`chip ${state.tone}`}>{state.label}</span>}
            {activeSprint.isActive && (
              <span className="chip">
                <Flag size={11} aria-hidden="true" /> Active sprint
              </span>
            )}
            <span className="sprint-goal">{activeSprint.goal}</span>
          </div>
        )}
      </div>

      {summary && (
        <>
          <div className="stats">
            <div>
              <div className="stat-label">Tasks done</div>
              <div className="stat-value">
                {summary.completedTasks}
                <small> / {summary.totalTasks}</small>
              </div>
            </div>
            <div>
              <div className="stat-label">Points</div>
              <div className="stat-value">
                {summary.completedStoryPoints}
                <small> / {summary.totalStoryPoints}</small>
              </div>
            </div>
            <div>
              <div className="stat-label">Progress</div>
              <div className="stat-value">
                {summary.completionRatePercent}
                <small>%</small>
              </div>
            </div>
          </div>

          <div
            className="progress"
            role="img"
            aria-label={`${summary.completedTasks} of ${summary.totalTasks} tasks done`}
          >
            {total === 0 && <span style={{ flex: 1 }} />}
            {BOARD_COLUMNS.map((col) => {
              const n = summary.countsByStatus?.[col.id] ?? 0;
              return n > 0 ? <span key={col.id} style={{ flexGrow: n, background: col.accent }} /> : null;
            })}
          </div>
          <div className="progress-legend" aria-hidden="true">
            {BOARD_COLUMNS.map((col) => (
              <span key={col.id}>
                <i style={{ background: col.accent }} />
                {col.label} {summary.countsByStatus?.[col.id] ?? 0}
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
