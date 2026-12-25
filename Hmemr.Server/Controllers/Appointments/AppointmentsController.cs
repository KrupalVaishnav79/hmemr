using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Hmemr.Server.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AppointmentsController : ControllerBase
{
    private readonly AppointmentService _service;

    public AppointmentsController(AppointmentService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] DateTime? date = null, [FromQuery] string? doctorId = null, [FromQuery] string? status = null)
    {
        return Ok(await _service.GetAllAsync(date, doctorId, status));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Appointment appointment)
    {
        var created = await _service.CreateAsync(appointment);
        return Ok(created);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateAppointmentStatusRequest req)
    {
        var ok = await _service.UpdateStatusAsync(id, req.Status);
        return ok ? NoContent() : NotFound();
    }
}
