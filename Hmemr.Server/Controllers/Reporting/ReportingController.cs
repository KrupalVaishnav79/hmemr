using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportingController : ControllerBase
{
    private readonly IPatientRepository _patients;
    private readonly IDoctorRepository _doctors;
    private readonly IAppointmentRepository _appointments;
    private readonly IBillRepository _bills;
    private readonly IPharmacyInvoiceRepository _pharmacyInvoices;
    private readonly ILabRepository _labs;
    private readonly IRadiologyRepository _radiology;
    private readonly IAdmissionRepository _admissions;

    public ReportingController(
        IPatientRepository patients,
        IDoctorRepository doctors,
        IAppointmentRepository appointments,
        IBillRepository bills,
        IPharmacyInvoiceRepository pharmacyInvoices,
        ILabRepository labs,
        IRadiologyRepository radiology,
        IAdmissionRepository admissions)
    {
        _patients = patients;
        _doctors = doctors;
        _appointments = appointments;
        _bills = bills;
        _pharmacyInvoices = pharmacyInvoices;
        _labs = labs;
        _radiology = radiology;
        _admissions = admissions;
    }

    [HttpGet("overview")]
    public async Task<IActionResult> GetOverview()
    {
        var patients = await _patients.CountAsync();
        var appointments = await _appointments.GetAllAsync();
        var bills = await _bills.GetAllAsync();
        var pharmacyInvoices = await _pharmacyInvoices.GetAllAsync();
        var labs = await _labs.GetAllAsync();
        var radiology = await _radiology.GetAllAsync();
        var admissions = await _admissions.GetAllAsync();
        var doctors = await _doctors.GetAllAsync();

        var hospitalCollected = bills.Sum(b => b.PaidAmount);
        var hospitalPending = bills.Sum(b => Math.Max(0, b.TotalAmount - b.PaidAmount));
        var pharmacyCollected = pharmacyInvoices.Sum(p => p.TotalAmount);

        var doctorStats = doctors.Select(d =>
        {
            var docApts = appointments.Where(a => a.DoctorId == d.Id && a.Status != "Cancelled").ToList();
            return new
            {
                doctorName = d.FullName,
                department = d.DepartmentName,
                totalVisits = docApts.Count,
                completedVisits = docApts.Count(a => a.Status == "Completed"),
                estimatedFeeRevenue = docApts.Sum(a => a.ConsultationFee)
            };
        }).OrderByDescending(x => x.totalVisits).ToList();

        return Ok(new
        {
            totalPatients = patients,
            totalAppointments = appointments.Count,
            activeAdmissions = admissions.Count(a => a.Status == "Admitted"),
            totalDischarged = admissions.Count(a => a.Status == "Discharged"),
            totalLabTests = labs.Count,
            totalRadiologyScans = radiology.Count,
            hospitalCollected,
            hospitalPending,
            pharmacyCollected,
            grandTotalRevenue = hospitalCollected + pharmacyCollected,
            doctorStats
        });
    }
}
