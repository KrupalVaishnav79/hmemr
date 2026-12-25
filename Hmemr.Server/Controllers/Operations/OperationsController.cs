using System.Security.Claims;
using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OperationsController : ControllerBase
{
    private readonly IGenericRepository<VaccinationRecord> _vaccinations;
    private readonly IGenericRepository<WardSupplyRequest> _wardSupply;
    private readonly IGenericRepository<CssdLog> _cssd;
    private readonly IGenericRepository<FixedAsset> _assets;
    private readonly IPatientRepository _patients;

    public OperationsController(
        IGenericRepository<VaccinationRecord> vaccinations,
        IGenericRepository<WardSupplyRequest> wardSupply,
        IGenericRepository<CssdLog> cssd,
        IGenericRepository<FixedAsset> assets,
        IPatientRepository patients)
    {
        _vaccinations = vaccinations;
        _wardSupply = wardSupply;
        _cssd = cssd;
        _assets = assets;
        _patients = patients;
    }

    // Vaccination
    [HttpGet("vaccinations")]
    public async Task<IActionResult> GetVaccinations() => Ok(await _vaccinations.GetAllAsync());

    [HttpPost("vaccinations")]
    public async Task<IActionResult> AddVaccination([FromBody] VaccinationRecord rec)
    {
        var patient = await _patients.GetByIdAsync(rec.PatientId);
        if (patient != null)
        {
            rec.PatientName = patient.FullName;
            rec.PatientCode = patient.PatientCode;
        }
        if (string.IsNullOrWhiteSpace(rec.AdministeredBy))
            rec.AdministeredBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "Nurse";
        rec.CreatedAt = DateTime.UtcNow;
        rec.UpdatedAt = DateTime.UtcNow;
        rec.IsActive = true;
        return Ok(await _vaccinations.CreateAsync(rec));
    }

    // Ward Supply
    [HttpGet("ward-supply")]
    public async Task<IActionResult> GetWardSupply() => Ok(await _wardSupply.GetAllAsync());

    [HttpPost("ward-supply")]
    public async Task<IActionResult> AddWardSupply([FromBody] WardSupplyRequest req)
    {
        var count = await _wardSupply.CountAsync();
        req.RequestNumber = $"WSR-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        req.RequestedBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "Nurse";
        req.CreatedAt = DateTime.UtcNow;
        req.UpdatedAt = DateTime.UtcNow;
        req.IsActive = true;
        return Ok(await _wardSupply.CreateAsync(req));
    }

    [HttpPost("ward-supply/{id}/issue")]
    public async Task<IActionResult> IssueWardSupply(string id)
    {
        var existing = await _wardSupply.GetByIdAsync(id);
        if (existing == null) return NotFound();
        existing.Status = "Issued";
        existing.UpdatedAt = DateTime.UtcNow;
        await _wardSupply.UpdateAsync(id, existing);
        return Ok(existing);
    }

    // CSSD
    [HttpGet("cssd")]
    public async Task<IActionResult> GetCssd() => Ok(await _cssd.GetAllAsync());

    [HttpPost("cssd")]
    public async Task<IActionResult> AddCssd([FromBody] CssdLog log)
    {
        var count = await _cssd.CountAsync();
        log.BatchCode = $"CSSD-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        if (string.IsNullOrWhiteSpace(log.SterilizedBy))
            log.SterilizedBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "CSSD Tech";
        log.SterilizedAt = DateTime.UtcNow;
        log.CreatedAt = DateTime.UtcNow;
        log.UpdatedAt = DateTime.UtcNow;
        log.IsActive = true;
        return Ok(await _cssd.CreateAsync(log));
    }

    // Fixed Assets
    [HttpGet("assets")]
    public async Task<IActionResult> GetAssets() => Ok(await _assets.GetAllAsync());

    [HttpPost("assets")]
    public async Task<IActionResult> AddAsset([FromBody] FixedAsset asset)
    {
        var count = await _assets.CountAsync();
        if (string.IsNullOrWhiteSpace(asset.AssetCode))
            asset.AssetCode = $"AST-{(count + 1):D3}";
        asset.CreatedAt = DateTime.UtcNow;
        asset.UpdatedAt = DateTime.UtcNow;
        asset.IsActive = true;
        return Ok(await _assets.CreateAsync(asset));
    }
}
