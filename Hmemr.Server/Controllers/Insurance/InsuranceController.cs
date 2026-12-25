using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InsuranceController : ControllerBase
{
    private readonly IGenericRepository<InsuranceClaim> _claims;
    private readonly IGenericRepository<SsuScheme> _schemes;
    private readonly IPatientRepository _patients;

    public InsuranceController(
        IGenericRepository<InsuranceClaim> claims,
        IGenericRepository<SsuScheme> schemes,
        IPatientRepository patients)
    {
        _claims = claims;
        _schemes = schemes;
        _patients = patients;
    }

    [HttpGet("claims")]
    public async Task<IActionResult> GetClaims() => Ok(await _claims.GetAllAsync());

    [HttpPost("claims")]
    public async Task<IActionResult> CreateClaim([FromBody] InsuranceClaim claim)
    {
        var patient = await _patients.GetByIdAsync(claim.PatientId);
        if (patient != null)
        {
            claim.PatientName = patient.FullName;
            claim.PatientCode = patient.PatientCode;
        }
        var count = await _claims.CountAsync();
        claim.ClaimNumber = $"CLM-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        claim.CreatedAt = DateTime.UtcNow;
        claim.UpdatedAt = DateTime.UtcNow;
        claim.IsActive = true;
        return Ok(await _claims.CreateAsync(claim));
    }

    [HttpPatch("claims/{id}")]
    public async Task<IActionResult> UpdateClaim(string id, [FromBody] InsuranceClaim body)
    {
        var existing = await _claims.GetByIdAsync(id);
        if (existing == null) return NotFound();
        existing.Status = body.Status;
        existing.ApprovedAmount = body.ApprovedAmount;
        existing.Remarks = body.Remarks;
        existing.UpdatedAt = DateTime.UtcNow;
        await _claims.UpdateAsync(id, existing);
        return Ok(existing);
    }

    [HttpGet("ssu")]
    public async Task<IActionResult> GetSchemes() => Ok(await _schemes.GetAllAsync());

    [HttpPost("ssu")]
    public async Task<IActionResult> CreateScheme([FromBody] SsuScheme scheme)
    {
        scheme.CreatedAt = DateTime.UtcNow;
        scheme.UpdatedAt = DateTime.UtcNow;
        scheme.IsActive = true;
        return Ok(await _schemes.CreateAsync(scheme));
    }
}
