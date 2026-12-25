using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PayrollController : ControllerBase
{
    private readonly IGenericRepository<PayrollRecord> _payroll;
    private readonly IGenericRepository<DoctorIncentive> _incentives;
    private readonly IDoctorRepository _doctors;

    public PayrollController(
        IGenericRepository<PayrollRecord> payroll,
        IGenericRepository<DoctorIncentive> incentives,
        IDoctorRepository doctors)
    {
        _payroll = payroll;
        _incentives = incentives;
        _doctors = doctors;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _payroll.GetAllAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] PayrollRecord rec)
    {
        var count = await _payroll.CountAsync();
        rec.PaySlipNumber = $"PAY-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        rec.NetSalary = Math.Max(0, rec.BasicSalary + rec.Allowances - rec.Deductions);
        rec.CreatedAt = DateTime.UtcNow;
        rec.UpdatedAt = DateTime.UtcNow;
        rec.IsActive = true;
        return Ok(await _payroll.CreateAsync(rec));
    }

    [HttpPost("{id}/pay")]
    public async Task<IActionResult> MarkPaid(string id)
    {
        var existing = await _payroll.GetByIdAsync(id);
        if (existing == null) return NotFound();
        existing.Status = "Paid";
        existing.UpdatedAt = DateTime.UtcNow;
        await _payroll.UpdateAsync(id, existing);
        return Ok(existing);
    }

    [HttpGet("incentives")]
    public async Task<IActionResult> GetIncentives() => Ok(await _incentives.GetAllAsync());

    [HttpPost("incentives")]
    public async Task<IActionResult> CreateIncentive([FromBody] DoctorIncentive inc)
    {
        var doc = await _doctors.GetByIdAsync(inc.DoctorId);
        if (doc != null) inc.DoctorName = doc.FullName;
        inc.IncentiveAmount = Math.Round(inc.TotalBilledAmount * (inc.CommissionPercent / 100m), 2);
        inc.CreatedAt = DateTime.UtcNow;
        inc.UpdatedAt = DateTime.UtcNow;
        inc.IsActive = true;
        return Ok(await _incentives.CreateAsync(inc));
    }
}
