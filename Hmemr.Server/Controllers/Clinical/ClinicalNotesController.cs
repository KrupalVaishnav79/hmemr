using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ClinicalNotesController : ControllerBase
{
    private readonly ClinicalNoteService _service;

    public ClinicalNotesController(ClinicalNoteService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetRecent() => Ok(await _service.GetRecentAsync());

    [HttpGet("patient/{patientId}")]
    public async Task<IActionResult> GetByPatient(string patientId) =>
        Ok(await _service.GetByPatientAsync(patientId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] ClinicalNote note) =>
        Ok(await _service.CreateAsync(note));
}
