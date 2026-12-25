using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class ClinicalNoteService
{
    private readonly IClinicalNoteRepository _notes;
    private readonly IPatientRepository _patients;
    private readonly IDoctorRepository _doctors;
    private readonly IAppointmentRepository _appointments;

    public ClinicalNoteService(
        IClinicalNoteRepository notes,
        IPatientRepository patients,
        IDoctorRepository doctors,
        IAppointmentRepository appointments)
    {
        _notes = notes;
        _patients = patients;
        _doctors = doctors;
        _appointments = appointments;
    }

    public Task<List<ClinicalNote>> GetByPatientAsync(string patientId) => _notes.GetByPatientAsync(patientId);
    public Task<List<ClinicalNote>> GetRecentAsync(int limit = 30) => _notes.GetRecentAsync(limit);

    public async Task<ClinicalNote> CreateAsync(ClinicalNote note)
    {
        var patient = await _patients.GetByIdAsync(note.PatientId);
        if (patient != null) note.PatientName = patient.FullName;

        var doctor = await _doctors.GetByIdAsync(note.DoctorId);
        if (doctor != null) note.DoctorName = doctor.FullName;

        note.VisitDate = DateTime.UtcNow;
        note.CreatedAt = DateTime.UtcNow;
        note.UpdatedAt = DateTime.UtcNow;
        note.IsActive = true;

        var created = await _notes.CreateAsync(note);

        if (!string.IsNullOrWhiteSpace(note.AppointmentId))
            await _appointments.UpdateStatusAsync(note.AppointmentId, "Completed");

        return created;
    }
}
