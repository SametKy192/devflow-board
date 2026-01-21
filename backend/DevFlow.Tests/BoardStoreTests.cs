using DevFlow.Api.Models;
using DevFlow.Api.Services;
using FluentAssertions;

namespace DevFlow.Tests;

public class BoardStoreTests
{
    private static InMemoryBoardStore CreateStore() => new();

    [Fact]
    public void SeedData_ContainsTwoSprints_AndActiveSprint()
    {
        var store = CreateStore();
        var sprints = store.GetSprints();

        sprints.Should().HaveCount(2);
        sprints.Should().ContainSingle(s => s.IsActive);
    }

    [Fact]
    public void CreateTask_AssignsToActiveSprint_WhenSprintIdOmitted()
    {
        var store = CreateStore();
        var activeSprint = store.GetSprints().Single(s => s.IsActive);

        var task = store.CreateTask(new CreateTaskRequest(
            Title: "Implement dark mode toggle",
            Description: "Persist theme preference in localStorage",
            SprintId: null,
            Priority: TaskPriority.Low,
            Assignee: "Ayse",
            StoryPoints: 2,
            Tags: ["UI", "Theme"]));

        task.SprintId.Should().Be(activeSprint.Id);
        task.Tags.Should().BeEquivalentTo(["ui", "theme"]);
        task.IsCompleted.Should().BeFalse();
    }

    [Fact]
    public void MoveTask_ToDone_MarksTaskCompleted_AndUpdatesSummary()
    {
        var store = CreateStore();
        var activeSprint = store.GetSprints().Single(s => s.IsActive);
        var todoTask = store.GetTasks(activeSprint.Id, BoardTaskStatus.Todo).First();

        var before = store.GetSummary(activeSprint.Id);
        var moved = store.MoveTask(todoTask.Id, new MoveTaskRequest(BoardTaskStatus.Done));
        var after = store.GetSummary(activeSprint.Id);

        moved.Should().NotBeNull();
        moved!.IsCompleted.Should().BeTrue();
        after.CompletedTasks.Should().Be(before.CompletedTasks + 1);
        after.CompletedStoryPoints.Should().Be(before.CompletedStoryPoints + todoTask.StoryPoints);
    }

    [Fact]
    public void GetTasks_FiltersBySearchTermAndPriority()
    {
        var store = CreateStore();

        var critical = store.GetTasks(priority: TaskPriority.Critical);
        critical.Should().ContainSingle();

        var dockerMatches = store.GetTasks(search: "docker");
        dockerMatches.Should().ContainSingle(t => t.Tags.Contains("docker"));
    }

    [Fact]
    public void CreateSprint_ThrowsWhenEndDateBeforeStartDate()
    {
        var store = CreateStore();

        var act = () => store.CreateSprint(new CreateSprintRequest(
            Name: "Invalid Sprint",
            Goal: "Should fail",
            StartDate: new DateOnly(2026, 2, 10),
            EndDate: new DateOnly(2026, 2, 1)));

        act.Should().Throw<ArgumentException>().WithMessage("*EndDate*");
    }

    [Fact]
    public void ActivateSprint_SwitchesActiveFlagToTarget()
    {
        var store = CreateStore();
        var inactive = store.GetSprints().First(s => !s.IsActive);

        var activated = store.ActivateSprint(inactive.Id);

        activated.Should().NotBeNull();
        activated!.IsActive.Should().BeTrue();
        store.GetSprints().Count(s => s.IsActive).Should().Be(1);
    }

    [Fact]
    public void DeleteTask_RemovesTask_AndReturnsFalseForMissing()
    {
        var store = CreateStore();
        var task = store.GetTasks().First();

        store.DeleteTask(task.Id).Should().BeTrue();
        store.GetTask(task.Id).Should().BeNull();
        store.DeleteTask(Guid.NewGuid()).Should().BeFalse();
    }
}
