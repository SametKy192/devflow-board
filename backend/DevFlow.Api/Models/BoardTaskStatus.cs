namespace DevFlow.Api.Models;

/// <summary>Workflow columns on the Kanban board.</summary>
public enum BoardTaskStatus
{
    Backlog = 0,
    Todo = 1,
    InProgress = 2,
    InReview = 3,
    Done = 4
}
