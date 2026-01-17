using System.ComponentModel.DataAnnotations;

namespace DevFlow.Api.Models;

/// <summary>Payload to create a new task card.</summary>
public sealed record CreateTaskRequest(
    [Required, MinLength(2), MaxLength(120)] string Title,
    [MaxLength(1000)] string Description,
    Guid? SprintId,
    BoardTaskStatus Status = BoardTaskStatus.Todo,
    TaskPriority Priority = TaskPriority.Medium,
    [MaxLength(60)] string Assignee = "Unassigned",
    [Range(1, 21)] int StoryPoints = 3,
    IReadOnlyList<string>? Tags = null);

/// <summary>Payload to update an existing task card.</summary>
public sealed record UpdateTaskRequest(
    [Required, MinLength(2), MaxLength(120)] string Title,
    [MaxLength(1000)] string Description,
    BoardTaskStatus Status,
    TaskPriority Priority,
    [MaxLength(60)] string Assignee,
    [Range(1, 21)] int StoryPoints,
    IReadOnlyList<string>? Tags = null);

/// <summary>Payload to transition a task card between columns.</summary>
public sealed record MoveTaskRequest(
    BoardTaskStatus Status,
    int? OrderIndex = null);

/// <summary>Payload to create a new sprint.</summary>
public sealed record CreateSprintRequest(
    [Required, MinLength(2), MaxLength(80)] string Name,
    [MaxLength(300)] string Goal,
    DateOnly StartDate,
    DateOnly EndDate,
    bool IsActive = false);
