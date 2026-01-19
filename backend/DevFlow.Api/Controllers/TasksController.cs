using DevFlow.Api.Models;
using DevFlow.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace DevFlow.Api.Controllers;

/// <summary>REST API endpoints for managing Kanban board tasks and transitions.</summary>
[ApiController]
[Route("api/tasks")]
public sealed class TasksController(IBoardStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<BoardTask>> GetAll(
        [FromQuery] Guid? sprintId,
        [FromQuery] BoardTaskStatus? status,
        [FromQuery] TaskPriority? priority,
        [FromQuery] string? search)
        => Ok(store.GetTasks(sprintId, status, priority, search));

    [HttpGet("{id:guid}")]
    public ActionResult<BoardTask> GetById(Guid id)
    {
        var task = store.GetTask(id);
        return task is null ? NotFound(new { error = $"Task '{id}' was not found." }) : Ok(task);
    }

    [HttpPost]
    public ActionResult<BoardTask> Create([FromBody] CreateTaskRequest request)
    {
        try
        {
            var created = store.CreateTask(request);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPut("{id:guid}")]
    public ActionResult<BoardTask> Update(Guid id, [FromBody] UpdateTaskRequest request)
    {
        var updated = store.UpdateTask(id, request);
        return updated is null ? NotFound(new { error = $"Task '{id}' was not found." }) : Ok(updated);
    }

    [HttpPatch("{id:guid}/move")]
    public ActionResult<BoardTask> Move(Guid id, [FromBody] MoveTaskRequest request)
    {
        var moved = store.MoveTask(id, request);
        return moved is null ? NotFound(new { error = $"Task '{id}' was not found." }) : Ok(moved);
    }

    [HttpDelete("{id:guid}")]
    public IActionResult Delete(Guid id)
        => store.DeleteTask(id) ? NoContent() : NotFound(new { error = $"Task '{id}' was not found." });
}
