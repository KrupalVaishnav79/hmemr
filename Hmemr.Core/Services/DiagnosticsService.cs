using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class DiagnosticsService
{
    private readonly ILabRepository _labs;
    private readonly IRadiologyRepository _radiology;
    private readonly IPatientRepository _patients;
    private readonly IDoctorRepository _doctors;

    public DiagnosticsService(
        ILabRepository labs,
        IRadiologyRepository radiology,
        IPatientRepository patients,
        IDoctorRepository doctors)
    {
        _labs = labs;
        _radiology = radiology;
        _patients = patients;
        _doctors = doctors;
    }

    // --- LABORATORY ---
    public Task<List<LabRequisition>> GetLabRequisitionsAsync(string? status = null) =>
        _labs.GetAllAsync(status);

    public async Task<LabRequisition> CreateLabRequisitionAsync(LabRequisition req)
    {
        var patient = await _patients.GetByIdAsync(req.PatientId);
        if (patient != null)
        {
            req.PatientName = patient.FullName;
            req.PatientCode = patient.PatientCode;
        }
        if (!string.IsNullOrWhiteSpace(req.DoctorId))
        {
            var doc = await _doctors.GetByIdAsync(req.DoctorId);
            if (doc != null) req.DoctorName = doc.FullName;
        }

        var count = await _labs.CountAsync();
        req.RequisitionNumber = $"LAB-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        req.Status = "Pending";
        req.CreatedAt = DateTime.UtcNow;
        req.UpdatedAt = DateTime.UtcNow;
        req.IsActive = true;
        return await _labs.CreateAsync(req);
    }

    public async Task<LabRequisition?> CollectSampleAsync(string id)
    {
        var req = await _labs.GetByIdAsync(id);
        if (req == null) return null;

        req.SampleCode = $"SMP-{DateTime.UtcNow:MMdd}-{req.RequisitionNumber[^4..]}";
        req.SampleCollectedAt = DateTime.UtcNow;
        req.Status = "SampleCollected";
        req.UpdatedAt = DateTime.UtcNow;
        await _labs.UpdateAsync(id, req);
        return req;
    }

    public async Task<LabRequisition?> SaveLabResultsAsync(string id, List<LabResultItem> results, string comments, bool verify, string verifiedBy)
    {
        var req = await _labs.GetByIdAsync(id);
        if (req == null) return null;

        req.Results = results;
        req.Comments = comments;
        req.Status = verify ? "Verified" : "ResultAdded";
        if (verify)
        {
            req.VerifiedBy = verifiedBy;
            req.VerifiedAt = DateTime.UtcNow;
        }
        req.UpdatedAt = DateTime.UtcNow;
        await _labs.UpdateAsync(id, req);
        return req;
    }

    // --- RADIOLOGY ---
    public Task<List<RadiologyRequisition>> GetRadiologyRequisitionsAsync(string? status = null) =>
        _radiology.GetAllAsync(status);

    public async Task<RadiologyRequisition> CreateRadiologyRequisitionAsync(RadiologyRequisition req)
    {
        var patient = await _patients.GetByIdAsync(req.PatientId);
        if (patient != null)
        {
            req.PatientName = patient.FullName;
            req.PatientCode = patient.PatientCode;
        }
        if (!string.IsNullOrWhiteSpace(req.DoctorId))
        {
            var doc = await _doctors.GetByIdAsync(req.DoctorId);
            if (doc != null) req.DoctorName = doc.FullName;
        }

        var count = await _radiology.CountAsync();
        req.ImagingNumber = $"RAD-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        req.Status = "Pending";
        req.CreatedAt = DateTime.UtcNow;
        req.UpdatedAt = DateTime.UtcNow;
        req.IsActive = true;
        return await _radiology.CreateAsync(req);
    }

    public async Task<RadiologyRequisition?> MarkScannedAsync(string id)
    {
        var req = await _radiology.GetByIdAsync(id);
        if (req == null) return null;
        req.Status = "Scanned";
        req.UpdatedAt = DateTime.UtcNow;
        await _radiology.UpdateAsync(id, req);
        return req;
    }

    public async Task<RadiologyRequisition?> SaveRadiologyReportAsync(string id, string reportText, string impression, string reportedBy)
    {
        var req = await _radiology.GetByIdAsync(id);
        if (req == null) return null;

        req.ReportText = reportText;
        req.Impression = impression;
        req.ReportedBy = reportedBy;
        req.ReportedAt = DateTime.UtcNow;
        req.Status = "Reported";
        req.UpdatedAt = DateTime.UtcNow;
        await _radiology.UpdateAsync(id, req);
        return req;
    }
}
