using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OtController : ControllerBase
{
    private readonly IGenericRepository<OtBooking> _repo;
    private readonly IPatientRepository _patients;

    public OtController(IGenericRepository<OtBooking> repo, IPatientRepository patients)
    {
        _repo = repo;
        _patients = patients;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _repo.GetAllAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] OtBooking item)
    {
        var patient = await _patients.GetByIdAsync(item.PatientId);
        if (patient != null)
        {
            item.PatientName = patient.FullName;
            item.PatientCode = patient.PatientCode;
        }
        var count = await _repo.CountAsync();
        item.OtNumber = $"OT-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        item.IsActive = true;
        return Ok(await _repo.CreateAsync(item));
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] Dictionary<string, string> body)
    {
        var existing = await _repo.GetByIdAsync(id);
        if (existing == null) return NotFound();
        if (body.TryGetValue("status", out var status)) existing.Status = status;
        if (body.TryGetValue("postOpNotes", out var notes)) existing.PostOpNotes = notes;
        existing.UpdatedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(id, existing);
        return Ok(existing);
    }
}
