import type {
  BoardSummary,
  BoardTask,
  BoardTaskStatus,
  CreateTaskPayload,
  Sprint,
  TaskComment,
  TaskPriority,
  UpdateTaskPayload
} from "../types/board";
import { demoStore } from "./demoStore";

const BASE = "/api";

let useDemoMode =
  typeof window !== "undefined" && window.location.hostname.endsWith("github.io");

export function isDemoMode(): boolean {
  return useDemoMode;
}

async function withFallback<T>(
  apiCall: () => Promise<T>,
  demoFallback: () => T
): Promise<T> {
  if (useDemoMode) {
    return demoFallback();
  }

  try {
    return await apiCall();
  } catch (err) {
    // Switch to localStorage demo mode when static hosting cannot reach .NET backend
    if (err instanceof TypeError || (err instanceof Error && err.message.startsWith("API_UNREACHABLE"))) {
      useDemoMode = true;
      return demoFallback();
    }
    throw err;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    },
    ...init
  });

  const contentType = res.headers.get("content-type") ?? "";
  if (res.status === 404 && !contentType.includes("application/json")) {
    throw new Error("API_UNREACHABLE");
  }

  if (!res.ok) {
    const body = contentType.includes("application/json")
      ? await res.json().catch(() => null)
      : null;
    if (!body && res.status >= 500) {
      throw new Error("API_UNREACHABLE");
    }
    throw new Error(body?.error ?? `Request failed (${res.status})`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const boardApi = {
  getSprints: (): Promise<Sprint[]> =>
    withFallback(
      () => request<Sprint[]>(`${BASE}/sprints`),
      () => demoStore.getSprints()
    ),

  activateSprint: (sprintId: string): Promise<Sprint> =>
    withFallback(
      () =>
        request<Sprint>(`${BASE}/sprints/${sprintId}/activate`, {
          method: "PATCH"
        }),
      () => demoStore.activateSprint(sprintId)
    ),

  getSummary: (sprintId?: string): Promise<BoardSummary> => {
    const params = sprintId ? `?sprintId=${encodeURIComponent(sprintId)}` : "";
    return withFallback(
      () => request<BoardSummary>(`${BASE}/sprints/summary${params}`),
      () => demoStore.getSummary(sprintId)
    );
  },

  getTasks: (filters: {
    sprintId?: string;
    priority?: TaskPriority | "ALL";
    search?: string;
  }): Promise<BoardTask[]> => {
    const qs = new URLSearchParams();
    if (filters.sprintId) qs.set("sprintId", filters.sprintId);
    if (filters.priority && filters.priority !== "ALL") qs.set("priority", filters.priority);
    if (filters.search?.trim()) qs.set("search", filters.search.trim());
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return withFallback(
      () => request<BoardTask[]>(`${BASE}/tasks${suffix}`),
      () => demoStore.getTasks(filters)
    );
  },

  createTask: (payload: CreateTaskPayload): Promise<BoardTask> =>
    withFallback(
      () =>
        request<BoardTask>(`${BASE}/tasks`, {
          method: "POST",
          body: JSON.stringify(payload)
        }),
      () => demoStore.createTask(payload)
    ),

  updateTask: (taskId: string, patch: UpdateTaskPayload): Promise<BoardTask> =>
    withFallback(
      () =>
        request<BoardTask>(`${BASE}/tasks/${taskId}`, {
          method: "PATCH",
          body: JSON.stringify(patch)
        }),
      () => demoStore.updateTask(taskId, patch)
    ),

  getComments: (taskId: string): Promise<TaskComment[]> =>
    withFallback(
      () => request<TaskComment[]>(`${BASE}/tasks/${taskId}/comments`),
      () => demoStore.getComments(taskId)
    ),

  addComment: (taskId: string, author: string, body: string): Promise<TaskComment> =>
    withFallback(
      () =>
        request<TaskComment>(`${BASE}/tasks/${taskId}/comments`, {
          method: "POST",
          body: JSON.stringify({ author, body })
        }),
      () => demoStore.addComment(taskId, author, body)
    ),

  deleteComment: (taskId: string, commentId: string): Promise<void> =>
    withFallback(
      () => request<void>(`${BASE}/tasks/${taskId}/comments/${commentId}`, { method: "DELETE" }),
      () => demoStore.deleteComment(commentId)
    ),

  moveTask: (taskId: string, status: BoardTaskStatus): Promise<BoardTask> =>
    withFallback(
      () =>
        request<BoardTask>(`${BASE}/tasks/${taskId}/move`, {
          method: "PATCH",
          body: JSON.stringify({ status })
        }),
      () => demoStore.moveTask(taskId, status)
    ),

  deleteTask: (taskId: string): Promise<void> =>
    withFallback(
      () =>
        request<void>(`${BASE}/tasks/${taskId}`, {
          method: "DELETE"
        }),
      () => demoStore.deleteTask(taskId)
    )
};
