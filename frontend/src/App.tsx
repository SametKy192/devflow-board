import { useCallback, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { boardApi } from "./api/boardApi";
import { CreateTaskModal } from "./components/CreateTaskModal";
import { FilterBar } from "./components/FilterBar";
import { HeaderStats } from "./components/HeaderStats";
import { KanbanColumn } from "./components/KanbanColumn";
import {
  BOARD_COLUMNS,
  type BoardSummary,
  type BoardTask,
  type BoardTaskStatus,
  type CreateTaskPayload,
  type Sprint,
  type TaskPriority
} from "./types/board";

export default function App() {
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [selectedSprintId, setSelectedSprintId] = useState<string>("");
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [summary, setSummary] = useState<BoardSummary | null>(null);
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<TaskPriority | "ALL">("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const loadBoard = useCallback(async (sprintId: string, q: string, prio: TaskPriority | "ALL") => {
    try {
      setError(null);
      const [taskList, summaryData] = await Promise.all([
        boardApi.getTasks({ sprintId, search: q, priority: prio }),
        boardApi.getSummary(sprintId)
      ]);
      setTasks(taskList);
      setSummary(summaryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load board data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    boardApi
      .getSprints()
      .then((list) => {
        if (!active) return;
        setSprints(list);
        const preferred = list.find((s) => s.isActive) ?? list[0];
        if (preferred) {
          setSelectedSprintId(preferred.id);
        } else {
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to reach API.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (selectedSprintId) {
      loadBoard(selectedSprintId, search, priority);
    }
  }, [selectedSprintId, search, priority, loadBoard]);

  const activeSprint = useMemo(
    () => sprints.find((s) => s.id === selectedSprintId),
    [sprints, selectedSprintId]
  );

  const tasksByStatus = useMemo(() => {
    const grouped: Record<BoardTaskStatus, BoardTask[]> = {
      Backlog: [],
      Todo: [],
      InProgress: [],
      InReview: [],
      Done: []
    };
    for (const task of tasks) {
      grouped[task.status]?.push(task);
    }
    return grouped;
  }, [tasks]);

  async function handleMoveTask(taskId: string, targetStatus: BoardTaskStatus) {
    const previous = tasks;
    const current = tasks.find((t) => t.id === taskId);
    if (!current || current.status === targetStatus) return;

    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: targetStatus, isCompleted: targetStatus === "Done" }
          : t
      )
    );

    try {
      await boardApi.moveTask(taskId, targetStatus);
      const nextSummary = await boardApi.getSummary(selectedSprintId);
      setSummary(nextSummary);
    } catch (err) {
      setTasks(previous);
      setError(err instanceof Error ? err.message : "Failed to move task.");
    }
  }

  async function handleCreateTask(payload: CreateTaskPayload) {
    await boardApi.createTask(payload);
    await loadBoard(selectedSprintId, search, priority);
  }

  async function handleDeleteTask(taskId: string) {
    const previous = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      await boardApi.deleteTask(taskId);
      const nextSummary = await boardApi.getSummary(selectedSprintId);
      setSummary(nextSummary);
    } catch (err) {
      setTasks(previous);
      setError(err instanceof Error ? err.message : "Failed to delete task.");
    }
  }

  return (
    <div className="app-shell">
      <HeaderStats activeSprint={activeSprint} summary={summary} />

      <FilterBar
        sprints={sprints}
        selectedSprintId={selectedSprintId}
        search={search}
        priority={priority}
        onSelectSprint={setSelectedSprintId}
        onSearchChange={setSearch}
        onPriorityChange={setPriority}
        onOpenCreate={() => setShowCreateModal(true)}
        onRefresh={() => loadBoard(selectedSprintId, search, priority)}
      />

      {error && (
        <div className="toast-error" role="alert">
          <span>{error}</span>
          <button type="button" className="icon-btn" onClick={() => setError(null)}>
            <X size={16} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="empty-column">Loading sprint board...</div>
      ) : (
        <main className="board-grid">
          {BOARD_COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              status={col.id}
              label={col.label}
              accent={col.accent}
              tasks={tasksByStatus[col.id]}
              onDropTask={handleMoveTask}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </main>
      )}

      {showCreateModal && selectedSprintId && (
        <CreateTaskModal
          sprintId={selectedSprintId}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateTask}
        />
      )}
    </div>
  );
}
