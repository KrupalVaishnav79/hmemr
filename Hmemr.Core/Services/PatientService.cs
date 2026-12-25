using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using MongoDB.Driver;

namespace Hmemr.Core.Services;

public class PatientService
{
    private readonly MongoDbContext _db;

    public PatientService(MongoDbContext db)
    {
        _db = db;
    }

    public async Task<List<Patient>> GetAllAsync(string? search = null)
    {
        var filter = Builders<Patient>.Filter.Eq(p => p.IsActive, true);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var regex = new MongoDB.Bson.BsonRegularExpression(search, "i");
            filter &= Builders<Patient>.Filter.Or(
                Builders<Patient>.Filter.Regex(p => p.FirstName, regex),
                Builders<Patient>.Filter.Regex(p => p.MiddleName, regex),
                Builders<Patient>.Filter.Regex(p => p.LastName, regex),
                Builders<Patient>.Filter.Regex(p => p.PatientCode, regex),
                Builders<Patient>.Filter.Regex(p => p.PhoneNumber, regex),
                Builders<Patient>.Filter.Regex(p => p.PANNumber, regex)
            );
        }

        return await _db.Patients.Find(filter)
            .SortByDescending(p => p.CreatedAt)
            .ToListAsync();
    }

    public async Task<Patient?> GetByIdAsync(string id) =>
        await _db.Patients.Find(p => p.Id == id && p.IsActive).FirstOrDefaultAsync();

    public async Task<Patient> CreateAsync(Patient patient)
    {
        var count = await _db.Patients.CountDocumentsAsync(_ => true);
        patient.PatientCode = $"PAT-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        patient.CreatedAt = DateTime.UtcNow;
        patient.UpdatedAt = DateTime.UtcNow;
        patient.IsActive = true;

        await _db.Patients.InsertOneAsync(patient);
        return patient;
    }

    public async Task<bool> UpdateAsync(string id, Patient updated)
    {
        updated.Id = id;
        updated.UpdatedAt = DateTime.UtcNow;
        var result = await _db.Patients.ReplaceOneAsync(p => p.Id == id, updated);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var update = Builders<Patient>.Update
            .Set(p => p.IsActive, false)
            .Set(p => p.UpdatedAt, DateTime.UtcNow);
        var result = await _db.Patients.UpdateOneAsync(p => p.Id == id, update);
        return result.ModifiedCount > 0;
    }
}
