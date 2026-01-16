namespace DevFlow.Api.Models;

/// <summary>Represents an iteration / sprint container for board tasks.</summary>
public sealed class Sprint
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Goal { get; set; } = string.Empty;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public bool IsActive { get; set; }
}
