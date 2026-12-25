using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using MongoDB.Driver;

namespace Hmemr.Core.Services;

public class AppointmentService
{
    private readonly MongoDbContext _db;

    public AppointmentService(MongoDbContext db)
    {
        _db = db;
    }

    public async Task<List<Appointment>> GetAllAsync(DateTime? date = null, string? doctorId = null, string? status = null)
    {
        var filter = Builders<Appointment>.Filter.Eq(a => a.IsActive, true);
        if (date.HasValue)
        {
            var start = date.Value.Date;
            var end = start.AddDays(1);
            filter &= Builders<Appointment>.Filter.Gte(a => a.AppointmentDate, start) &
                      Builders<Appointment>.Filter.Lt(a => a.AppointmentDate, end);
        }
        if (!string.IsNullOrWhiteSpace(doctorId))
            filter &= Builders<Appointment>.Filter.Eq(a => a.DoctorId, doctorId);
        if (!string.IsNullOrWhiteSpace(status))
            filter &= Builders<Appointment>.Filter.Eq(a => a.Status, status);

        return await _db.Appointments.Find(filter)
            .SortByDescending(a => a.AppointmentDate)
            .ThenBy(a => a.TokenNumber)
            .ToListAsync();
    }

    public async Task<Appointment> CreateAsync(Appointment appointment)
    {
        var patient = await _db.Patients.Find(p => p.Id == appointment.PatientId).FirstOrDefaultAsync();
        if (patient != null)
        {
            appointment.PatientName = patient.FullName;
            appointment.PatientCode = patient.PatientCode;
        }

        var doctor = await _db.Doctors.Find(d => d.Id == appointment.DoctorId).FirstOrDefaultAsync();
        if (doctor != null)
        {
            appointment.DoctorName = doctor.FullName;
            appointment.DepartmentName = doctor.DepartmentName;
        }

        var totalCount = await _db.Appointments.CountDocumentsAsync(_ => true);
        appointment.AppointmentCode = $"APT-{DateTime.UtcNow.Year}-{(totalCount + 1):D4}";

        var dayStart = appointment.AppointmentDate.Date;
        var dayEnd = dayStart.AddDays(1);
        var dayCount = await _db.Appointments.CountDocumentsAsync(a =>
            a.DoctorId == appointment.DoctorId &&
            a.AppointmentDate >= dayStart &&
            a.AppointmentDate < dayEnd);

        appointment.TokenNumber = (int)dayCount + 1;
        appointment.CreatedAt = DateTime.UtcNow;
        appointment.UpdatedAt = DateTime.UtcNow;
        appointment.IsActive = true;

        await _db.Appointments.InsertOneAsync(appointment);
        return appointment;
    }

    public async Task<bool> UpdateStatusAsync(string id, string status)
    {
        var update = Builders<Appointment>.Update
            .Set(a => a.Status, status)
            .Set(a => a.UpdatedAt, DateTime.UtcNow);
        var result = await _db.Appointments.UpdateOneAsync(a => a.Id == id, update);
        return result.ModifiedCount > 0;
    }
}
