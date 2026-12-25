using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MaternityController : ControllerBase
{
    private readonly IGenericRepository<MaternityRecord> _repo;
    private readonly IPatientRepository _patients;

    public MaternityController(IGenericRepository<MaternityRecord> repo, IPatientRepository patients)
    {
        _repo = repo;
        _patients = patients;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _repo.GetAllAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] MaternityRecord item)
    {
        var patient = await _patients.GetByIdAsync(item.PatientId);
        if (patient != null)
        {
            item.PatientName = patient.FullName;
            item.PatientCode = patient.PatientCode;
        }
        var count = await _repo.CountAsync();
        item.RecordNumber = $"MAT-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        item.IsActive = true;
        return Ok(await _repo.CreateAsync(item));
    }
}
