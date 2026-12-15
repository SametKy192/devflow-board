import {
  BOARD_COLUMNS,
  type BoardSummary,
  type BoardTask,
  type BoardTaskStatus,
  type CreateTaskPayload,
  type Sprint,
  type TaskComment,
  type TaskPriority,
  type UpdateTaskPayload
} from "../types/board";

const SPRINTS_KEY = "devflow_demo_sprints_v2";
const COMMENTS_KEY = "devflow_demo_comments_v1";

/** Demo sprint dates are relative to today so the first sprint always looks current. */
const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);
const TASKS_KEY = "devflow_demo_tasks_v1";

const DEFAULT_SPRINTS: Sprint[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    name: "Sprint 01 — Core Board & API",
    goal: "Deliver Kanban API endpoints, drag-and-drop workflow, and sprint analytics.",
    startDate: isoDay(-5),
    endDate: isoDay(8),
    isActive: true
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    name: "Sprint 02 — Hardening & Telemetry",
    goal: "Add audit timeline, keyboard shortcuts, and OpenTelemetry tracing.",
    startDate: isoDay(9),
    endDate: isoDay(22),
    isActive: false
  }
];

const NOW = new Date().toISOString();

const DEFAULT_TASKS: BoardTask[] = [
  {
    id: "22222222-2222-2222-2222-222222222201",
    sprintId: DEFAULT_SPRINTS[0].id,
    title: "Design domain contracts & status workflow",
    description: "Define BoardTask, Sprint, and transition rules across five Kanban stages.",
    status: "Done",
    priority: "High",
    assignee: "Samet",
    storyPoints: 3,
    tags: ["backend", "architecture"],
    orderIndex: 0,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: true
  },
  {
    id: "22222222-2222-2222-2222-222222222202",
    sprintId: DEFAULT_SPRINTS[0].id,
    title: "Implement thread-safe BoardStore service",
    description: "Add in-memory concurrent lock protection and summary aggregation.",
    status: "Done",
    priority: "High",
    assignee: "Samet",
    storyPoints: 5,
    tags: ["backend", "api"],
    orderIndex: 1,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: true
  },
  {
    id: "22222222-2222-2222-2222-222222222203",
    sprintId: DEFAULT_SPRINTS[0].id,
    title: "Build KanbanColumn drag-and-drop dropzones",
    description: "Support smooth HTML5 drag-and-drop transitions with optimistic UI state.",
    status: "InReview",
    priority: "High",
    assignee: "Ayse",
    storyPoints: 5,
    tags: ["frontend", "ux"],
    orderIndex: 0,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: false
  },
  {
    id: "22222222-2222-2222-2222-222222222204",
    sprintId: DEFAULT_SPRINTS[0].id,
    title: "Add live search and priority filtering",
    description: "Filter task cards by keyword, assignee, tag, and urgency level.",
    status: "InProgress",
    priority: "Medium",
    assignee: "Mehmet",
    storyPoints: 3,
    tags: ["frontend"],
    orderIndex: 0,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: false
  },
  {
    id: "22222222-2222-2222-2222-222222222205",
    sprintId: DEFAULT_SPRINTS[0].id,
    title: "Write xUnit integration & store unit tests",
    description: "Verify sprint switching, task transitions, and invalid date rejection.",
    status: "InProgress",
    priority: "Critical",
    assignee: "Samet",
    storyPoints: 5,
    tags: ["testing", "backend"],
    orderIndex: 1,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: false
  },
  {
    id: "22222222-2222-2222-2222-222222222206",
    sprintId: DEFAULT_SPRINTS[0].id,
    title: "Add multi-stage Dockerfiles & Nginx proxy",
    description: "Containerize .NET 10 API and Vite React SPA with compose networking.",
    status: "Todo",
    priority: "Medium",
    assignee: "Can",
    storyPoints: 3,
    tags: ["devops", "docker"],
    orderIndex: 0,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: false
  },
  {
    id: "22222222-2222-2222-2222-222222222207",
    sprintId: DEFAULT_SPRINTS[0].id,
    title: "Add keyboard shortcut to open Quick Task modal",
    description: "Allow pressing 'N' outside inputs to create a card rapidly.",
    status: "Backlog",
    priority: "Low",
    assignee: "Ayse",
    storyPoints: 2,
    tags: ["frontend", "dx"],
    orderIndex: 0,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: false
  },
  {
    id: "22222222-2222-2222-2222-222222222208",
    sprintId: DEFAULT_SPRINTS[1].id,
    title: "Emit OpenTelemetry spans for task moves",
    description: "Instrument board transitions for distributed observability.",
    status: "Backlog",
    priority: "Medium",
    assignee: "Samet",
    storyPoints: 5,
    tags: ["observability", "backend"],
    orderIndex: 0,
    createdAtUtc: NOW,
    updatedAtUtc: NOW,
    isCompleted: false
  }
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw) as T;
  } catch {
    return structuredClone(fallback);
  }
}

/** Same-origin tabs talk through this channel; absent where BroadcastChannel is unsupported. */
const syncChannel: BroadcastChannel | null =
  typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("devflow-board-sync");

/** Calls `onChange` when another tab changed the board; returns an unsubscribe function. */
export function subscribeBoardChanges(onChange: () => void): () => void {
  if (!syncChannel) return () => {};
  const channel = syncChannel;
  const handler = () => onChange();
  channel.addEventListener("message", handler);
  return () => channel.removeEventListener("message", handler);
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  syncChannel?.postMessage("changed");
}

export const demoStore = {
  getSprints(): Sprint[] {
    return readJson(SPRINTS_KEY, DEFAULT_SPRINTS);
  },

  activateSprint(sprintId: string): Sprint {
    const sprints = readJson(SPRINTS_KEY, DEFAULT_SPRINTS).map((s) => ({
      ...s,
      isActive: s.id === sprintId
    }));
    writeJson(SPRINTS_KEY, sprints);
    const found = sprints.find((s) => s.id === sprintId);
    if (!found) throw new Error(`Sprint '${sprintId}' was not found.`);
    return found;
  },

  getTasks(filters: {
    sprintId?: string;
    priority?: TaskPriority | "ALL";
    search?: string;
  }): BoardTask[] {
    let items = readJson(TASKS_KEY, DEFAULT_TASKS);

    if (filters.sprintId) {
      items = items.filter((t) => t.sprintId === filters.sprintId);
    }
    if (filters.priority && filters.priority !== "ALL") {
      items = items.filter((t) => t.priority === filters.priority);
    }
    if (filters.search?.trim()) {
      const term = filters.search.trim().toLowerCase();
      items = items.filter(
        (t) =>
          t.title.toLowerCase().includes(term) ||
          t.description.toLowerCase().includes(term) ||
          t.assignee.toLowerCase().includes(term) ||
          t.tags.some((tag) => tag.toLowerCase().includes(term))
      );
    }

    const statusOrder = new Map(BOARD_COLUMNS.map((c, idx) => [c.id, idx]));
    return items.sort(
      (a, b) =>
        (statusOrder.get(a.status) ?? 0) - (statusOrder.get(b.status) ?? 0) ||
        a.orderIndex - b.orderIndex
    );
  },

  createTask(payload: CreateTaskPayload): BoardTask {
    const tasks = readJson(TASKS_KEY, DEFAULT_TASKS);
    const nextOrder =
      tasks
        .filter((t) => t.sprintId === payload.sprintId && t.status === payload.status)
        .reduce((max, t) => Math.max(max, t.orderIndex), -1) + 1;

    const now = new Date().toISOString();
    const created: BoardTask = {
      id: crypto.randomUUID(),
      sprintId: payload.sprintId,
      title: payload.title.trim(),
      description: payload.description.trim(),
      status: payload.status,
      priority: payload.priority,
      assignee: payload.assignee.trim() || "Unassigned",
      storyPoints: payload.storyPoints,
      tags: payload.tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
      orderIndex: nextOrder,
      createdAtUtc: now,
      updatedAtUtc: now,
      isCompleted: payload.status === "Done",
      ...(payload.dueDate ? { dueDate: payload.dueDate } : {})
    };

    tasks.push(created);
    writeJson(TASKS_KEY, tasks);
    return created;
  },

  moveTask(taskId: string, status: BoardTaskStatus): BoardTask {
    const tasks = readJson(TASKS_KEY, DEFAULT_TASKS);
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx < 0) throw new Error(`Task '${taskId}' was not found.`);

    const target = tasks[idx];
    const nextOrder =
      tasks
        .filter((t) => t.sprintId === target.sprintId && t.status === status && t.id !== taskId)
        .reduce((max, t) => Math.max(max, t.orderIndex), -1) + 1;

    const updated: BoardTask = {
      ...target,
      status,
      orderIndex: nextOrder,
      updatedAtUtc: new Date().toISOString(),
      isCompleted: status === "Done"
    };

    tasks[idx] = updated;
    writeJson(TASKS_KEY, tasks);
    return updated;
  },

  updateTask(taskId: string, patch: UpdateTaskPayload): BoardTask {
    const tasks = readJson(TASKS_KEY, DEFAULT_TASKS);
    const idx = tasks.findIndex((t) => t.id === taskId);
    if (idx < 0) throw new Error(`Task '${taskId}' was not found.`);

    const current = tasks[idx];
    const title = patch.title === undefined ? current.title : patch.title.trim();
    if (title.length < 2) throw new Error("Title must be at least 2 characters.");

    const status = patch.status ?? current.status;
    const updated: BoardTask = {
      ...current,
      title,
      description: patch.description === undefined ? current.description : patch.description.trim(),
      status,
      priority: patch.priority ?? current.priority,
      assignee: patch.assignee === undefined ? current.assignee : patch.assignee.trim() || "Unassigned",
      storyPoints: patch.storyPoints ?? current.storyPoints,
      tags: patch.tags === undefined ? current.tags : patch.tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
      updatedAtUtc: new Date().toISOString(),
      isCompleted: status === "Done"
    };
    if ("dueDate" in patch) {
      if (patch.dueDate) updated.dueDate = patch.dueDate;
      else delete updated.dueDate;
    }

    tasks[idx] = updated;
    writeJson(TASKS_KEY, tasks);
    return updated;
  },

  getComments(taskId: string): TaskComment[] {
    return readJson<TaskComment[]>(COMMENTS_KEY, []).filter((c) => c.taskId === taskId);
  },

  addComment(taskId: string, author: string, body: string): TaskComment {
    const text = body.trim();
    if (!text) throw new Error("Write something before posting.");
    if (text.length > 1000) throw new Error("Comments are limited to 1000 characters.");
    const comment: TaskComment = {
      id: crypto.randomUUID(),
      taskId,
      author,
      body: text,
      createdAtUtc: new Date().toISOString()
    };
    writeJson(COMMENTS_KEY, [...readJson<TaskComment[]>(COMMENTS_KEY, []), comment]);
    return comment;
  },

  deleteComment(commentId: string): void {
    writeJson(
      COMMENTS_KEY,
      readJson<TaskComment[]>(COMMENTS_KEY, []).filter((c) => c.id !== commentId)
    );
  },

  deleteTask(taskId: string): void {
    const tasks = readJson(TASKS_KEY, DEFAULT_TASKS).filter((t) => t.id !== taskId);
    writeJson(TASKS_KEY, tasks);
    writeJson(
      COMMENTS_KEY,
      readJson<TaskComment[]>(COMMENTS_KEY, []).filter((c) => c.taskId !== taskId)
    );
  },

  getSummary(sprintId?: string): BoardSummary {
    const all = readJson(TASKS_KEY, DEFAULT_TASKS);
    const scoped = sprintId ? all.filter((t) => t.sprintId === sprintId) : all;

    const totalTasks = scoped.length;
    const completedTasks = scoped.filter((t) => t.isCompleted).length;
    const totalStoryPoints = scoped.reduce((sum, t) => sum + t.storyPoints, 0);
    const completedStoryPoints = scoped
      .filter((t) => t.isCompleted)
      .reduce((sum, t) => sum + t.storyPoints, 0);

    const completionRatePercent =
      totalStoryPoints === 0
        ? 0
        : Math.round((completedStoryPoints / totalStoryPoints) * 1000) / 10;

    const countsByStatus: Record<string, number> = {
      Backlog: 0,
      Todo: 0,
      InProgress: 0,
      InReview: 0,
      Done: 0
    };
    for (const t of scoped) {
      countsByStatus[t.status] = (countsByStatus[t.status] ?? 0) + 1;
    }

    const countsByPriority: Record<string, number> = {
      Low: 0,
      Medium: 0,
      High: 0,
      Critical: 0
    };
    for (const t of scoped) {
      countsByPriority[t.priority] = (countsByPriority[t.priority] ?? 0) + 1;
    }

    return {
      totalTasks,
      completedTasks,
      totalStoryPoints,
      completedStoryPoints,
      completionRatePercent,
      countsByStatus,
      countsByPriority
    };
  }
};
