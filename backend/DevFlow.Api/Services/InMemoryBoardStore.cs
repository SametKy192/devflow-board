using DevFlow.Api.Models;

namespace DevFlow.Api.Services;

/// <summary>Thread-safe in-memory store with realistic seed data for local runs and tests.</summary>
public sealed class InMemoryBoardStore : IBoardStore
{
    private readonly Lock _sync = new();
    private readonly List<Sprint> _sprints = [];
    private readonly List<BoardTask> _tasks = [];

    public InMemoryBoardStore()
    {
        Seed();
    }

    public IReadOnlyList<Sprint> GetSprints()
    {
        lock (_sync)
        {
            return [.. _sprints.OrderByDescending(s => s.IsActive).ThenBy(s => s.StartDate)];
        }
    }

    public Sprint? GetSprint(Guid id)
    {
        lock (_sync)
        {
            return _sprints.FirstOrDefault(s => s.Id == id);
        }
    }

    public Sprint CreateSprint(CreateSprintRequest request)
    {
        if (request.EndDate < request.StartDate)
            throw new ArgumentException("EndDate must be on or after StartDate.");

        lock (_sync)
        {
            if (request.IsActive)
            {
                foreach (var existing in _sprints)
                    existing.IsActive = false;
            }

            var sprint = new Sprint
            {
                Name = request.Name.Trim(),
                Goal = request.Goal.Trim(),
                StartDate = request.StartDate,
                EndDate = request.EndDate,
                IsActive = request.IsActive
            };

            _sprints.Add(sprint);
            return sprint;
        }
    }

    public Sprint? ActivateSprint(Guid id)
    {
        lock (_sync)
        {
            var target = _sprints.FirstOrDefault(s => s.Id == id);
            if (target is null) return null;

            foreach (var s in _sprints)
                s.IsActive = s.Id == id;

            return target;
        }
    }

    public IReadOnlyList<BoardTask> GetTasks(
        Guid? sprintId = null,
        BoardTaskStatus? status = null,
        TaskPriority? priority = null,
        string? search = null)
    {
        lock (_sync)
        {
            IEnumerable<BoardTask> query = _tasks;

            if (sprintId.HasValue)
                query = query.Where(t => t.SprintId == sprintId.Value);

            if (status.HasValue)
                query = query.Where(t => t.Status == status.Value);

            if (priority.HasValue)
                query = query.Where(t => t.Priority == priority.Value);

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = search.Trim();
                query = query.Where(t =>
                    t.Title.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    t.Description.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    t.Assignee.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                    t.Tags.Any(tag => tag.Contains(term, StringComparison.OrdinalIgnoreCase)));
            }

            return [.. query.OrderBy(t => t.Status).ThenBy(t => t.OrderIndex).ThenByDescending(t => t.UpdatedAtUtc)];
        }
    }

    public BoardTask? GetTask(Guid id)
    {
        lock (_sync)
        {
            return _tasks.FirstOrDefault(t => t.Id == id);
        }
    }

    public BoardTask CreateTask(CreateTaskRequest request)
    {
        lock (_sync)
        {
            var sprintId = request.SprintId
                ?? _sprints.FirstOrDefault(s => s.IsActive)?.Id
                ?? _sprints.First().Id;

            if (_sprints.All(s => s.Id != sprintId))
                throw new ArgumentException($"Sprint '{sprintId}' does not exist.");

            var nextOrder = _tasks
                .Where(t => t.SprintId == sprintId && t.Status == request.Status)
                .Select(t => t.OrderIndex)
                .DefaultIfEmpty(-1)
                .Max() + 1;

            var task = new BoardTask
            {
                SprintId = sprintId,
                Title = request.Title.Trim(),
                Description = request.Description.Trim(),
                Status = request.Status,
                Priority = request.Priority,
                Assignee = string.IsNullOrWhiteSpace(request.Assignee) ? "Unassigned" : request.Assignee.Trim(),
                StoryPoints = request.StoryPoints,
                Tags = NormalizeTags(request.Tags),
                OrderIndex = nextOrder
            };

            _tasks.Add(task);
            return task;
        }
    }

    public BoardTask? UpdateTask(Guid id, UpdateTaskRequest request)
    {
        lock (_sync)
        {
            var task = _tasks.FirstOrDefault(t => t.Id == id);
            if (task is null) return null;

            task.Title = request.Title.Trim();
            task.Description = request.Description.Trim();
            task.Status = request.Status;
            task.Priority = request.Priority;
            task.Assignee = string.IsNullOrWhiteSpace(request.Assignee) ? "Unassigned" : request.Assignee.Trim();
            task.StoryPoints = request.StoryPoints;
            task.Tags = NormalizeTags(request.Tags);
            task.UpdatedAtUtc = DateTime.UtcNow;

            return task;
        }
    }

    public BoardTask? MoveTask(Guid id, MoveTaskRequest request)
    {
        lock (_sync)
        {
            var task = _tasks.FirstOrDefault(t => t.Id == id);
            if (task is null) return null;

            task.Status = request.Status;
            task.OrderIndex = request.OrderIndex ?? _tasks
                .Where(t => t.SprintId == task.SprintId && t.Status == request.Status && t.Id != id)
                .Select(t => t.OrderIndex)
                .DefaultIfEmpty(-1)
                .Max() + 1;
            task.UpdatedAtUtc = DateTime.UtcNow;

            return task;
        }
    }

    public bool DeleteTask(Guid id)
    {
        lock (_sync)
        {
            var index = _tasks.FindIndex(t => t.Id == id);
            if (index < 0) return false;

            _tasks.RemoveAt(index);
            return true;
        }
    }

    public BoardSummary GetSummary(Guid? sprintId = null)
    {
        lock (_sync)
        {
            var scoped = sprintId.HasValue
                ? _tasks.Where(t => t.SprintId == sprintId.Value).ToList()
                : _tasks.ToList();

            var totalTasks = scoped.Count;
            var completedTasks = scoped.Count(t => t.IsCompleted);
            var totalPoints = scoped.Sum(t => t.StoryPoints);
            var completedPoints = scoped.Where(t => t.IsCompleted).Sum(t => t.StoryPoints);
            var rate = totalPoints == 0 ? 0d : Math.Round((double)completedPoints / totalPoints * 100d, 1);

            var byStatus = Enum.GetValues<BoardTaskStatus>()
                .ToDictionary(s => s.ToString(), s => scoped.Count(t => t.Status == s));

            var byPriority = Enum.GetValues<TaskPriority>()
                .ToDictionary(p => p.ToString(), p => scoped.Count(t => t.Priority == p));

            return new BoardSummary(
                totalTasks,
                completedTasks,
                totalPoints,
                completedPoints,
                rate,
                byStatus,
                byPriority);
        }
    }

    private static List<string> NormalizeTags(IReadOnlyList<string>? tags)
        => tags is null
            ? []
            : [.. tags.Where(t => !string.IsNullOrWhiteSpace(t)).Select(t => t.Trim().ToLowerInvariant()).Distinct()];

    private void Seed()
    {
        var sprint1 = new Sprint
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111101"),
            Name = "Sprint 01 — Core Board & API",
            Goal = "Deliver Kanban API endpoints, drag-and-drop workflow, and sprint analytics.",
            StartDate = new DateOnly(2026, 1, 15),
            EndDate = new DateOnly(2026, 1, 29),
            IsActive = true
        };

        var sprint2 = new Sprint
        {
            Id = Guid.Parse("11111111-1111-1111-1111-111111111102"),
            Name = "Sprint 02 — Hardening & Telemetry",
            Goal = "Add audit timeline, keyboard shortcuts, and OpenTelemetry tracing.",
            StartDate = new DateOnly(2026, 1, 30),
            EndDate = new DateOnly(2026, 2, 13),
            IsActive = false
        };

        _sprints.AddRange([sprint1, sprint2]);

        _tasks.AddRange([
            new BoardTask
            {
                SprintId = sprint1.Id,
                Title = "Design domain contracts & status workflow",
                Description = "Define BoardTask, Sprint, and transition rules across five Kanban stages.",
                Status = BoardTaskStatus.Done,
                Priority = TaskPriority.High,
                Assignee = "Samet",
                StoryPoints = 3,
                Tags = ["backend", "architecture"],
                OrderIndex = 0
            },
            new BoardTask
            {
                SprintId = sprint1.Id,
                Title = "Implement thread-safe BoardStore service",
                Description = "Add in-memory concurrent lock protection and summary aggregation.",
                Status = BoardTaskStatus.Done,
                Priority = TaskPriority.High,
                Assignee = "Samet",
                StoryPoints = 5,
                Tags = ["backend", "api"],
                OrderIndex = 1
            },
            new BoardTask
            {
                SprintId = sprint1.Id,
                Title = "Build KanbanColumn drag-and-drop dropzones",
                Description = "Support smooth HTML5 drag-and-drop transitions with optimistic UI state.",
                Status = BoardTaskStatus.InReview,
                Priority = TaskPriority.High,
                Assignee = "Ayse",
                StoryPoints = 5,
                Tags = ["frontend", "ux"],
                OrderIndex = 0
            },
            new BoardTask
            {
                SprintId = sprint1.Id,
                Title = "Add live search and priority filtering",
                Description = "Filter task cards by keyword, assignee, tag, and urgency level.",
                Status = BoardTaskStatus.InProgress,
                Priority = TaskPriority.Medium,
                Assignee = "Mehmet",
                StoryPoints = 3,
                Tags = ["frontend"],
                OrderIndex = 0
            },
            new BoardTask
            {
                SprintId = sprint1.Id,
                Title = "Write xUnit integration & store unit tests",
                Description = "Verify sprint switching, task transitions, and invalid date rejection.",
                Status = BoardTaskStatus.InProgress,
                Priority = TaskPriority.Critical,
                Assignee = "Samet",
                StoryPoints = 5,
                Tags = ["testing", "backend"],
                OrderIndex = 1
            },
            new BoardTask
            {
                SprintId = sprint1.Id,
                Title = "Add multi-stage Dockerfiles & Nginx proxy",
                Description = "Containerize .NET 10 API and Vite React SPA with compose networking.",
                Status = BoardTaskStatus.Todo,
                Priority = TaskPriority.Medium,
                Assignee = "Can",
                StoryPoints = 3,
                Tags = ["devops", "docker"],
                OrderIndex = 0
            },
            new BoardTask
            {
                SprintId = sprint1.Id,
                Title = "Add keyboard shortcut to open Quick Task modal",
                Description = "Allow pressing 'N' outside inputs to create a card rapidly.",
                Status = BoardTaskStatus.Backlog,
                Priority = TaskPriority.Low,
                Assignee = "Ayse",
                StoryPoints = 2,
                Tags = ["frontend", "dx"],
                OrderIndex = 0
            },
            new BoardTask
            {
                SprintId = sprint2.Id,
                Title = "Emit OpenTelemetry spans for task moves",
                Description = "Instrument board transitions for distributed observability.",
                Status = BoardTaskStatus.Backlog,
                Priority = TaskPriority.Medium,
                Assignee = "Samet",
                StoryPoints = 5,
                Tags = ["observability", "backend"],
                OrderIndex = 0
            }
        ]);
    }
}
