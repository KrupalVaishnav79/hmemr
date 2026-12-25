using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class DoctorService
{
    private readonly IDoctorRepository _doctors;
    private readonly IDepartmentRepository _departments;

    public DoctorService(IDoctorRepository doctors, IDepartmentRepository departments)
    {
        _doctors = doctors;
        _departments = departments;
    }

    public Task<List<Doctor>> GetAllAsync() => _doctors.GetAllAsync();
    public Task<Doctor?> GetByIdAsync(string id) => _doctors.GetByIdAsync(id);

    public async Task<Doctor> CreateAsync(Doctor doctor)
    {
        if (!string.IsNullOrWhiteSpace(doctor.DepartmentId))
        {
            var dept = await _departments.GetByIdAsync(doctor.DepartmentId);
            if (dept != null) doctor.DepartmentName = dept.Name;
        }
        doctor.CreatedAt = DateTime.UtcNow;
        doctor.UpdatedAt = DateTime.UtcNow;
        doctor.IsActive = true;
        return await _doctors.CreateAsync(doctor);
    }

    public async Task<bool> UpdateAsync(string id, Doctor updated)
    {
        updated.UpdatedAt = DateTime.UtcNow;
        if (!string.IsNullOrWhiteSpace(updated.DepartmentId))
        {
            var dept = await _departments.GetByIdAsync(updated.DepartmentId);
            if (dept != null) updated.DepartmentName = dept.Name;
        }
        return await _doctors.UpdateAsync(id, updated);
    }

    public Task<bool> DeleteAsync(string id) => _doctors.DeleteAsync(id);
    public Task<List<Department>> GetDepartmentsAsync() => _departments.GetAllAsync();

    public Task<Department> CreateDepartmentAsync(Department dept)
    {
        dept.CreatedAt = DateTime.UtcNow;
        dept.UpdatedAt = DateTime.UtcNow;
        dept.IsActive = true;
        return _departments.CreateAsync(dept);
    }
}
