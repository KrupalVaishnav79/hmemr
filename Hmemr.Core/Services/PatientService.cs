using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class PatientService
{
    private readonly IPatientRepository _repo;
    public PatientService(IPatientRepository repo) => _repo = repo;

    public Task<List<Patient>> GetAllAsync(string? search = null) => _repo.GetAllAsync(search);
    public Task<Patient?> GetByIdAsync(string id) => _repo.GetByIdAsync(id);

    public async Task<Patient> CreateAsync(Patient patient)
    {
        var count = await _repo.CountAsync();
        patient.PatientCode = $"PAT-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        patient.CreatedAt = DateTime.UtcNow;
        patient.UpdatedAt = DateTime.UtcNow;
        patient.IsActive = true;
        return await _repo.CreateAsync(patient);
    }

    public Task<bool> UpdateAsync(string id, Patient updated)
    {
        updated.UpdatedAt = DateTime.UtcNow;
        return _repo.UpdateAsync(id, updated);
    }

    public Task<bool> DeleteAsync(string id) => _repo.DeleteAsync(id);
}
