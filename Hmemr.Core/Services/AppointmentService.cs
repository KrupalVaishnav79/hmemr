using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class AppointmentService
{
    private readonly IAppointmentRepository _appointments;
    private readonly IPatientRepository _patients;
    private readonly IDoctorRepository _doctors;

    public AppointmentService(
        IAppointmentRepository appointments,
        IPatientRepository patients,
        IDoctorRepository doctors)
    {
        _appointments = appointments;
        _patients = patients;
        _doctors = doctors;
    }

    public Task<List<Appointment>> GetAllAsync(DateTime? date = null, string? doctorId = null, string? status = null) =>
        _appointments.GetAllAsync(date, doctorId, status);

    public async Task<Appointment> CreateAsync(Appointment appointment)
    {
        var patient = await _patients.GetByIdAsync(appointment.PatientId);
        if (patient != null)
        {
            appointment.PatientName = patient.FullName;
            appointment.PatientCode = patient.PatientCode;
        }

        var doctor = await _doctors.GetByIdAsync(appointment.DoctorId);
        if (doctor != null)
        {
            appointment.DoctorName = doctor.FullName;
            appointment.DepartmentName = doctor.DepartmentName;
        }

        var totalCount = await _appointments.CountAsync();
        appointment.AppointmentCode = $"APT-{DateTime.UtcNow.Year}-{(totalCount + 1):D4}";
        var dayCount = await _appointments.CountByDoctorDateAsync(appointment.DoctorId, appointment.AppointmentDate);
        appointment.TokenNumber = (int)dayCount + 1;
        appointment.CreatedAt = DateTime.UtcNow;
        appointment.UpdatedAt = DateTime.UtcNow;
        appointment.IsActive = true;

        return await _appointments.CreateAsync(appointment);
    }

    public Task<bool> UpdateStatusAsync(string id, string status) =>
        _appointments.UpdateStatusAsync(id, status);
}
