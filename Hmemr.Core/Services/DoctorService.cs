using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using MongoDB.Driver;

namespace Hmemr.Core.Services;

public class DoctorService
{
    private readonly MongoDbContext _db;

    public DoctorService(MongoDbContext db)
    {
        _db = db;
    }

    public async Task<List<Doctor>> GetAllAsync() =>
        await _db.Doctors.Find(d => d.IsActive).SortBy(d => d.FullName).ToListAsync();

    public async Task<Doctor?> GetByIdAsync(string id) =>
        await _db.Doctors.Find(d => d.Id == id && d.IsActive).FirstOrDefaultAsync();

    public async Task<Doctor> CreateAsync(Doctor doctor)
    {
        if (!string.IsNullOrWhiteSpace(doctor.DepartmentId))
        {
            var dept = await _db.Departments.Find(d => d.Id == doctor.DepartmentId).FirstOrDefaultAsync();
            if (dept != null) doctor.DepartmentName = dept.Name;
        }
        doctor.CreatedAt = DateTime.UtcNow;
        doctor.UpdatedAt = DateTime.UtcNow;
        doctor.IsActive = true;
        await _db.Doctors.InsertOneAsync(doctor);
        return doctor;
    }

    public async Task<bool> UpdateAsync(string id, Doctor updated)
    {
        updated.Id = id;
        updated.UpdatedAt = DateTime.UtcNow;
        if (!string.IsNullOrWhiteSpace(updated.DepartmentId))
        {
            var dept = await _db.Departments.Find(d => d.Id == updated.DepartmentId).FirstOrDefaultAsync();
            if (dept != null) updated.DepartmentName = dept.Name;
        }
        var result = await _db.Doctors.ReplaceOneAsync(d => d.Id == id, updated);
        return result.ModifiedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var update = Builders<Doctor>.Update.Set(d => d.IsActive, false).Set(d => d.UpdatedAt, DateTime.UtcNow);
        var result = await _db.Doctors.UpdateOneAsync(d => d.Id == id, update);
        return result.ModifiedCount > 0;
    }

    public async Task<List<Department>> GetDepartmentsAsync() =>
        await _db.Departments.Find(d => d.IsActive).SortBy(d => d.Name).ToListAsync();

    public async Task<Department> CreateDepartmentAsync(Department dept)
    {
        dept.CreatedAt = DateTime.UtcNow;
        dept.UpdatedAt = DateTime.UtcNow;
        dept.IsActive = true;
        await _db.Departments.InsertOneAsync(dept);
        return dept;
    }
}
