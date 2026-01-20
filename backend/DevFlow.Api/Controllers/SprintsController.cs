using DevFlow.Api.Models;
using DevFlow.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace DevFlow.Api.Controllers;

/// <summary>REST API endpoints for sprints and aggregated board summary metrics.</summary>
[ApiController]
[Route("api/sprints")]
public sealed class SprintsController(IBoardStore store) : ControllerBase
{
    [HttpGet]
    public ActionResult<IReadOnlyList<Sprint>> GetAll() => Ok(store.GetSprints());

    [HttpGet("{id:guid}")]
    public ActionResult<Sprint> GetById(Guid id)
    {
        var sprint = store.GetSprint(id);
        return sprint is null ? NotFound(new { error = $"Sprint '{id}' was not found." }) : Ok(sprint);
    }

    [HttpPost]
    public ActionResult<Sprint> Create([FromBody] CreateSprintRequest request)
    {
        try
        {
            var created = store.CreateSprint(request);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpPatch("{id:guid}/activate")]
    public ActionResult<Sprint> Activate(Guid id)
    {
        var activated = store.ActivateSprint(id);
        return activated is null ? NotFound(new { error = $"Sprint '{id}' was not found." }) : Ok(activated);
    }

    [HttpGet("summary")]
    public ActionResult<BoardSummary> GetSummary([FromQuery] Guid? sprintId)
        => Ok(store.GetSummary(sprintId));
}
