using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using MongoDB.Driver;

namespace Hmemr.Core.Services;

public class ClinicalNoteService
{
    private readonly MongoDbContext _db;

    public ClinicalNoteService(MongoDbContext db)
    {
        _db = db;
    }

    public async Task<List<ClinicalNote>> GetByPatientAsync(string patientId) =>
        await _db.ClinicalNotes
            .Find(n => n.PatientId == patientId && n.IsActive)
            .SortByDescending(n => n.VisitDate)
            .ToListAsync();

    public async Task<List<ClinicalNote>> GetRecentAsync(int limit = 30) =>
        await _db.ClinicalNotes
            .Find(n => n.IsActive)
            .SortByDescending(n => n.VisitDate)
            .Limit(limit)
            .ToListAsync();

    public async Task<ClinicalNote> CreateAsync(ClinicalNote note)
    {
        var patient = await _db.Patients.Find(p => p.Id == note.PatientId).FirstOrDefaultAsync();
        if (patient != null) note.PatientName = patient.FullName;

        var doctor = await _db.Doctors.Find(d => d.Id == note.DoctorId).FirstOrDefaultAsync();
        if (doctor != null) note.DoctorName = doctor.FullName;

        note.VisitDate = DateTime.UtcNow;
        note.CreatedAt = DateTime.UtcNow;
        note.UpdatedAt = DateTime.UtcNow;
        note.IsActive = true;

        await _db.ClinicalNotes.InsertOneAsync(note);

        if (!string.IsNullOrWhiteSpace(note.AppointmentId))
        {
            var aptUpdate = Builders<Appointment>.Update
                .Set(a => a.Status, "Completed")
                .Set(a => a.UpdatedAt, DateTime.UtcNow);
            await _db.Appointments.UpdateOneAsync(a => a.Id == note.AppointmentId, aptUpdate);
        }

        return note;
    }
}
