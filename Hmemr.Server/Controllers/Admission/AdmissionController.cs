using System.Security.Claims;
using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

public class TransferBedRequest
{
    public string NewBedId { get; set; } = string.Empty;
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AdmissionController : ControllerBase
{
    private readonly AdtService _service;
    public AdmissionController(AdtService service) => _service = service;

    [HttpGet("beds")]
    public async Task<IActionResult> GetBeds() => Ok(await _service.GetBedsAsync());

    [HttpPost("beds")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AddBed([FromBody] WardBed bed) => Ok(await _service.AddBedAsync(bed));

    [HttpGet]
    public async Task<IActionResult> GetAdmissions([FromQuery] string? status = null) =>
        Ok(await _service.GetAdmissionsAsync(status));

    [HttpPost("admit")]
    public async Task<IActionResult> Admit([FromBody] Admission admission) =>
        Ok(await _service.AdmitPatientAsync(admission));

    [HttpPost("{id}/transfer")]
    public async Task<IActionResult> TransferBed(string id, [FromBody] TransferBedRequest req)
    {
        var updated = await _service.TransferBedAsync(id, req.NewBedId);
        return updated == null ? BadRequest(new { message = "Invalid admission or bed already occupied" }) : Ok(updated);
    }

    [HttpPost("{id}/nursing-note")]
    public async Task<IActionResult> AddNursingNote(string id, [FromBody] NursingNoteItem note)
    {
        if (string.IsNullOrWhiteSpace(note.NurseName))
            note.NurseName = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "Nurse";
        var updated = await _service.AddNursingNoteAsync(id, note);
        return updated == null ? NotFound() : Ok(updated);
    }

    [HttpPost("{id}/discharge")]
    public async Task<IActionResult> Discharge(string id, [FromBody] DischargeSummaryInfo summary)
    {
        var updated = await _service.DischargePatientAsync(id, summary);
        return updated == null ? NotFound() : Ok(updated);
    }
}
