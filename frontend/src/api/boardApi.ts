import type {
  BoardSummary,
  BoardTask,
  BoardTaskStatus,
  CreateTaskPayload,
  Sprint,
  TaskPriority
} from "../types/board";

const BASE = "/api";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    },
    ...init
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error ?? `Request failed (${res.status})`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const boardApi = {
  getSprints: (): Promise<Sprint[]> => request<Sprint[]>(`${BASE}/sprints`),

  activateSprint: (sprintId: string): Promise<Sprint> =>
    request<Sprint>(`${BASE}/sprints/${sprintId}/activate`, {
      method: "PATCH"
    }),

  getSummary: (sprintId?: string): Promise<BoardSummary> => {
    const params = sprintId ? `?sprintId=${encodeURIComponent(sprintId)}` : "";
    return request<BoardSummary>(`${BASE}/sprints/summary${params}`);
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
    return request<BoardTask[]>(`${BASE}/tasks${suffix}`);
  },

  createTask: (payload: CreateTaskPayload): Promise<BoardTask> =>
    request<BoardTask>(`${BASE}/tasks`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),

  moveTask: (taskId: string, status: BoardTaskStatus): Promise<BoardTask> =>
    request<BoardTask>(`${BASE}/tasks/${taskId}/move`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    }),

  deleteTask: (taskId: string): Promise<void> =>
    request<void>(`${BASE}/tasks/${taskId}`, {
      method: "DELETE"
    })
};
