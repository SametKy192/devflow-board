export type BoardTaskStatus =
  | "Backlog"
  | "Todo"
  | "InProgress"
  | "InReview"
  | "Done";

export type TaskPriority = "Low" | "Medium" | "High" | "Critical";

export interface BoardTask {
  id: string;
  sprintId: string;
  title: string;
  description: string;
  status: BoardTaskStatus;
  priority: TaskPriority;
  assignee: string;
  storyPoints: number;
  tags: string[];
  orderIndex: number;
  createdAtUtc: string;
  updatedAtUtc: string;
  isCompleted: boolean;
  /** Optional deadline, YYYY-MM-DD. */
  dueDate?: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  author: string;
  body: string;
  createdAtUtc: string;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface BoardSummary {
  totalTasks: number;
  completedTasks: number;
  totalStoryPoints: number;
  completedStoryPoints: number;
  completionRatePercent: number;
  countsByStatus: Record<string, number>;
  countsByPriority: Record<string, number>;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  sprintId: string;
  status: BoardTaskStatus;
  priority: TaskPriority;
  assignee: string;
  storyPoints: number;
  tags: string[];
  dueDate?: string;
}

export type UpdateTaskPayload = Partial<Omit<CreateTaskPayload, "sprintId">>;

export const BOARD_COLUMNS: { id: BoardTaskStatus; label: string; accent: string }[] = [
  { id: "Backlog", label: "Backlog", accent: "#64748b" },
  { id: "Todo", label: "To Do", accent: "#3b82f6" },
  { id: "InProgress", label: "In Progress", accent: "#f59e0b" },
  { id: "InReview", label: "In Review", accent: "#a855f7" },
  { id: "Done", label: "Done", accent: "#22c55e" }
];
