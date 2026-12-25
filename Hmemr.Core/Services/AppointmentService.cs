using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class AppointmentService
{
    private readonly IAppointmentRepository _appointments;
    private readonly IPatientRepository _patients;
    private readonly IDoctorRepository _doctors;
    private readonly BillingService _billing;

    public AppointmentService(
        IAppointmentRepository appointments,
        IPatientRepository patients,
        IDoctorRepository doctors,
        BillingService billing)
    {
        _appointments = appointments;
        _patients = patients;
        _doctors = doctors;
        _billing = billing;
    }

    public Task<List<Appointment>> GetAllAsync(DateTime? date = null, string? doctorId = null, string? status = null) =>
        _appointments.GetAllAsync(date, doctorId, status);

    public async Task<List<Appointment>> GetTodayQueueAsync(string? doctorId = null)
    {
        var list = await _appointments.GetAllAsync(DateTime.UtcNow.Date, doctorId, null);
        return list
            .Where(a => a.Status != "Cancelled")
            .OrderBy(a => a.TokenNumber)
            .ToList();
    }

    public async Task<Appointment> CreateAsync(Appointment appointment, string billedBy = "Reception")
    {
        var patient = await _patients.GetByIdAsync(appointment.PatientId);
        if (patient != null)
        {
            appointment.PatientName = patient.FullName;
            appointment.PatientCode = patient.PatientCode;
            appointment.PatientPhone = patient.PhoneNumber;
        }

        var doctor = await _doctors.GetByIdAsync(appointment.DoctorId);
        if (doctor != null)
        {
            appointment.DoctorName = doctor.FullName;
            appointment.DepartmentId = doctor.DepartmentId ?? string.Empty;
            appointment.DepartmentName = doctor.DepartmentName;
            if (appointment.ConsultationFee <= 0 && appointment.VisitType != "Follow-up")
            {
                appointment.ConsultationFee = doctor.ConsultationFee;
            }
        }

        var totalCount = await _appointments.CountAsync();
        appointment.AppointmentCode = $"APT-{DateTime.UtcNow.Year}-{(totalCount + 1):D4}";
        var dayCount = await _appointments.CountByDoctorDateAsync(appointment.DoctorId, appointment.AppointmentDate);
        appointment.TokenNumber = (int)dayCount + 1;
        appointment.CreatedAt = DateTime.UtcNow;
        appointment.UpdatedAt = DateTime.UtcNow;
        appointment.IsActive = true;

        var created = await _appointments.CreateAsync(appointment);

        // Auto-generate OPD Consultation Bill if fee > 0 and marked Paid
        if (created.ConsultationFee > 0 && created.PaymentStatus == "Paid")
        {
            await _billing.CreateAsync(new Bill
            {
                PatientId = created.PatientId,
                AppointmentId = created.Id,
                PaidAmount = created.ConsultationFee,
                PaymentMode = created.PaymentMode,
                BilledBy = billedBy,
                Items = new List<BillItem>
                {
                    new()
                    {
                        ServiceName = $"OPD Consultation - {created.DoctorName} ({created.VisitType})",
                        Category = "Consultation",
                        Quantity = 1,
                        UnitPrice = created.ConsultationFee
                    }
                }
            });
        }

        return created;
    }

    public Task<bool> UpdateStatusAsync(string id, string status) =>
        _appointments.UpdateStatusAsync(id, status);
}
