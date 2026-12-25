using System.Security.Claims;
using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

public class SaveLabResultsRequest
{
    public List<LabResultItem> Results { get; set; } = new();
    public string Comments { get; set; } = string.Empty;
    public bool Verify { get; set; }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LabController : ControllerBase
{
    private readonly DiagnosticsService _service;
    public LabController(DiagnosticsService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status = null) =>
        Ok(await _service.GetLabRequisitionsAsync(status));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] LabRequisition req) =>
        Ok(await _service.CreateLabRequisitionAsync(req));

    [HttpPost("{id}/collect-sample")]
    public async Task<IActionResult> CollectSample(string id)
    {
        var updated = await _service.CollectSampleAsync(id);
        return updated == null ? NotFound() : Ok(updated);
    }

    [HttpPost("{id}/results")]
    public async Task<IActionResult> SaveResults(string id, [FromBody] SaveLabResultsRequest body)
    {
        var verifiedBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "Lab Tech";
        var updated = await _service.SaveLabResultsAsync(id, body.Results, body.Comments, body.Verify, verifiedBy);
        return updated == null ? NotFound() : Ok(updated);
    }
}
