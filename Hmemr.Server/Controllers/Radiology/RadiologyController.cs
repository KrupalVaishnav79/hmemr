using System.Security.Claims;
using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

public class SaveRadiologyReportRequest
{
    public string ReportText { get; set; } = string.Empty;
    public string Impression { get; set; } = string.Empty;
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class RadiologyController : ControllerBase
{
    private readonly DiagnosticsService _service;
    public RadiologyController(DiagnosticsService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status = null) =>
        Ok(await _service.GetRadiologyRequisitionsAsync(status));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] RadiologyRequisition req) =>
        Ok(await _service.CreateRadiologyRequisitionAsync(req));

    [HttpPost("{id}/scan")]
    public async Task<IActionResult> MarkScanned(string id)
    {
        var updated = await _service.MarkScannedAsync(id);
        return updated == null ? NotFound() : Ok(updated);
    }

    [HttpPost("{id}/report")]
    public async Task<IActionResult> SaveReport(string id, [FromBody] SaveRadiologyReportRequest body)
    {
        var reportedBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "Radiologist";
        var updated = await _service.SaveRadiologyReportAsync(id, body.ReportText, body.Impression, reportedBy);
        return updated == null ? NotFound() : Ok(updated);
    }
}
