using DevFlow.Api.Models;

namespace DevFlow.Api.Services;

/// <summary>Thread-safe persistence contract for sprints and Kanban tasks.</summary>
public interface IBoardStore
{
    IReadOnlyList<Sprint> GetSprints();
    Sprint? GetSprint(Guid id);
    Sprint CreateSprint(CreateSprintRequest request);
    Sprint? ActivateSprint(Guid id);

    IReadOnlyList<BoardTask> GetTasks(
        Guid? sprintId = null,
        BoardTaskStatus? status = null,
        TaskPriority? priority = null,
        string? search = null);

    BoardTask? GetTask(Guid id);
    BoardTask CreateTask(CreateTaskRequest request);
    BoardTask? UpdateTask(Guid id, UpdateTaskRequest request);
    BoardTask? MoveTask(Guid id, MoveTaskRequest request);
    bool DeleteTask(Guid id);

    BoardSummary GetSummary(Guid? sprintId = null);
}
