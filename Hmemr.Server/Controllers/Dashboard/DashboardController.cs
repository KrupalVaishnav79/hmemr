using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IPatientRepository _patients;
    private readonly IDoctorRepository _doctors;
    private readonly IAppointmentRepository _appointments;
    private readonly IBillRepository _bills;
    private readonly ISettingsRepository _settings;

    public DashboardController(
        IPatientRepository patients,
        IDoctorRepository doctors,
        IAppointmentRepository appointments,
        IBillRepository bills,
        ISettingsRepository settings)
    {
        _patients = patients;
        _doctors = doctors;
        _appointments = appointments;
        _bills = bills;
        _settings = settings;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var totalPatients = await _patients.CountAsync();
        var totalDoctors = await _doctors.CountAsync();
        var todayAppointments = await _appointments.CountByDateAsync(DateTime.UtcNow);

        var allBills = await _bills.GetAllAsync();
        var totalRevenue = allBills.Sum(b => b.PaidAmount);
        var pendingAmount = allBills.Sum(b => Math.Max(0, b.TotalAmount - b.PaidAmount));
        var recentAppointments = await _appointments.GetRecentAsync(5);

        return Ok(new
        {
            totalPatients,
            totalDoctors,
            todayAppointments,
            totalRevenue,
            pendingAmount,
            recentAppointments
        });
    }

    [HttpGet("settings")]
    public async Task<IActionResult> GetSettings() => Ok(await _settings.GetAsync());

    [HttpPut("settings")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateSettings([FromBody] HospitalSettings updated) =>
        Ok(await _settings.SaveAsync(updated));
}
