using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmergencyController : ControllerBase
{
    private readonly IGenericRepository<EmergencyCase> _repo;
    private readonly IPatientRepository _patients;

    public EmergencyController(IGenericRepository<EmergencyCase> repo, IPatientRepository patients)
    {
        _repo = repo;
        _patients = patients;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _repo.GetAllAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] EmergencyCase item)
    {
        var patient = await _patients.GetByIdAsync(item.PatientId);
        if (patient != null)
        {
            item.PatientName = patient.FullName;
            item.PatientCode = patient.PatientCode;
        }
        var count = await _repo.CountAsync();
        item.ErNumber = $"ER-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        item.ArrivalTime = DateTime.UtcNow;
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        item.IsActive = true;
        return Ok(await _repo.CreateAsync(item));
    }

    [HttpPatch("{id}/disposition")]
    public async Task<IActionResult> UpdateDisposition(string id, [FromBody] Dictionary<string, string> body)
    {
        var existing = await _repo.GetByIdAsync(id);
        if (existing == null) return NotFound();
        if (body.TryGetValue("disposition", out var disp)) existing.Disposition = disp;
        if (body.TryGetValue("treatmentNotes", out var notes)) existing.TreatmentNotes = notes;
        existing.UpdatedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(id, existing);
        return Ok(existing);
    }
}
