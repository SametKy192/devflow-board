namespace DevFlow.Api.Models;

/// <summary>Represents a trackable work item on a sprint Kanban board.</summary>
public sealed class BoardTask
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid SprintId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public BoardTaskStatus Status { get; set; } = BoardTaskStatus.Todo;
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public string Assignee { get; set; } = "Unassigned";
    public int StoryPoints { get; set; } = 1;
    public List<string> Tags { get; set; } = [];
    public int OrderIndex { get; set; }
    public DateTime CreatedAtUtc { get; init; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public bool IsCompleted => Status == BoardTaskStatus.Done;
}
