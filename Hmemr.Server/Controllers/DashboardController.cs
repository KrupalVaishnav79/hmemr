using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MongoDB.Driver;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly MongoDbContext _db;

    public DashboardController(MongoDbContext db)
    {
        _db = db;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var todayStart = DateTime.UtcNow.Date;
        var todayEnd = todayStart.AddDays(1);

        var totalPatients = await _db.Patients.CountDocumentsAsync(p => p.IsActive);
        var totalDoctors = await _db.Doctors.CountDocumentsAsync(d => d.IsActive);
        var todayAppointments = await _db.Appointments.CountDocumentsAsync(a =>
            a.IsActive && a.AppointmentDate >= todayStart && a.AppointmentDate < todayEnd);

        var allBills = await _db.Bills.Find(b => b.IsActive).ToListAsync();
        var totalRevenue = allBills.Sum(b => b.PaidAmount);
        var pendingAmount = allBills.Sum(b => Math.Max(0, b.TotalAmount - b.PaidAmount));

        var recentAppointments = await _db.Appointments
            .Find(a => a.IsActive)
            .SortByDescending(a => a.CreatedAt)
            .Limit(5)
            .ToListAsync();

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
    public async Task<IActionResult> GetSettings()
    {
        var settings = await _db.Settings.Find(_ => true).FirstOrDefaultAsync() ?? new HospitalSettings();
        return Ok(settings);
    }

    [HttpPut("settings")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateSettings([FromBody] HospitalSettings updated)
    {
        var existing = await _db.Settings.Find(_ => true).FirstOrDefaultAsync();
        if (existing == null)
        {
            await _db.Settings.InsertOneAsync(updated);
            return Ok(updated);
        }

        updated.Id = existing.Id;
        updated.UpdatedAt = DateTime.UtcNow;
        await _db.Settings.ReplaceOneAsync(s => s.Id == existing.Id, updated);
        return Ok(updated);
    }
}
