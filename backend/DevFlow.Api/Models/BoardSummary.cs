namespace DevFlow.Api.Models;

/// <summary>Aggregated metrics for the currently selected sprint or board.</summary>
public sealed record BoardSummary(
    int TotalTasks,
    int CompletedTasks,
    int TotalStoryPoints,
    int CompletedStoryPoints,
    double CompletionRatePercent,
    IReadOnlyDictionary<string, int> CountsByStatus,
    IReadOnlyDictionary<string, int> CountsByPriority);
