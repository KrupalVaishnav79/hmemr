using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class AdtService
{
    private readonly IWardBedRepository _beds;
    private readonly IAdmissionRepository _admissions;
    private readonly IPatientRepository _patients;
    private readonly IDoctorRepository _doctors;

    public AdtService(
        IWardBedRepository beds,
        IAdmissionRepository admissions,
        IPatientRepository patients,
        IDoctorRepository doctors)
    {
        _beds = beds;
        _admissions = admissions;
        _patients = patients;
        _doctors = doctors;
    }

    public Task<List<WardBed>> GetBedsAsync() => _beds.GetAllAsync();

    public Task<WardBed> AddBedAsync(WardBed bed)
    {
        bed.CreatedAt = DateTime.UtcNow;
        bed.UpdatedAt = DateTime.UtcNow;
        bed.IsActive = true;
        return _beds.CreateAsync(bed);
    }

    public Task<List<Admission>> GetAdmissionsAsync(string? status = null) =>
        _admissions.GetAllAsync(status);

    public async Task<Admission> AdmitPatientAsync(Admission admission)
    {
        var patient = await _patients.GetByIdAsync(admission.PatientId);
        if (patient != null)
        {
            admission.PatientName = patient.FullName;
            admission.PatientCode = patient.PatientCode;
        }

        var doctor = await _doctors.GetByIdAsync(admission.DoctorId);
        if (doctor != null) admission.DoctorName = doctor.FullName;

        var bed = await _beds.GetByIdAsync(admission.BedId);
        if (bed != null)
        {
            admission.WardName = bed.WardName;
            admission.BedCode = bed.BedCode;
            admission.DailyBedRate = bed.DailyRate;
        }

        var count = await _admissions.CountAsync();
        admission.AdmissionNumber = $"IPD-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        admission.AdmissionDate = DateTime.UtcNow;
        admission.Status = "Admitted";
        admission.CreatedAt = DateTime.UtcNow;
        admission.UpdatedAt = DateTime.UtcNow;
        admission.IsActive = true;

        var created = await _admissions.CreateAsync(admission);

        if (bed != null)
        {
            bed.IsOccupied = true;
            bed.CurrentAdmissionId = created.Id;
            bed.UpdatedAt = DateTime.UtcNow;
            await _beds.UpdateAsync(bed.Id, bed);
        }

        return created;
    }

    public async Task<Admission?> TransferBedAsync(string admissionId, string newBedId)
    {
        var adm = await _admissions.GetByIdAsync(admissionId);
        var newBed = await _beds.GetByIdAsync(newBedId);
        if (adm == null || newBed == null || newBed.IsOccupied) return null;

        if (!string.IsNullOrWhiteSpace(adm.BedId))
        {
            var oldBed = await _beds.GetByIdAsync(adm.BedId);
            if (oldBed != null)
            {
                oldBed.IsOccupied = false;
                oldBed.CurrentAdmissionId = null;
                oldBed.UpdatedAt = DateTime.UtcNow;
                await _beds.UpdateAsync(oldBed.Id, oldBed);
            }
        }

        newBed.IsOccupied = true;
        newBed.CurrentAdmissionId = adm.Id;
        newBed.UpdatedAt = DateTime.UtcNow;
        await _beds.UpdateAsync(newBed.Id, newBed);

        adm.BedId = newBed.Id;
        adm.WardName = newBed.WardName;
        adm.BedCode = newBed.BedCode;
        adm.DailyBedRate = newBed.DailyRate;
        adm.UpdatedAt = DateTime.UtcNow;
        await _admissions.UpdateAsync(adm.Id, adm);
        return adm;
    }

    public async Task<Admission?> AddNursingNoteAsync(string admissionId, NursingNoteItem note)
    {
        var adm = await _admissions.GetByIdAsync(admissionId);
        if (adm == null) return null;
        note.RecordedAt = DateTime.UtcNow;
        adm.NursingNotes.Add(note);
        adm.UpdatedAt = DateTime.UtcNow;
        await _admissions.UpdateAsync(adm.Id, adm);
        return adm;
    }

    public async Task<Admission?> DischargePatientAsync(string admissionId, DischargeSummaryInfo summary)
    {
        var adm = await _admissions.GetByIdAsync(admissionId);
        if (adm == null) return null;

        adm.Status = "Discharged";
        adm.DischargeDate = DateTime.UtcNow;
        adm.DischargeSummary = summary;
        adm.UpdatedAt = DateTime.UtcNow;
        await _admissions.UpdateAsync(adm.Id, adm);

        if (!string.IsNullOrWhiteSpace(adm.BedId))
        {
            var bed = await _beds.GetByIdAsync(adm.BedId);
            if (bed != null)
            {
                bed.IsOccupied = false;
                bed.CurrentAdmissionId = null;
                bed.UpdatedAt = DateTime.UtcNow;
                await _beds.UpdateAsync(bed.Id, bed);
            }
        }

        return adm;
    }
}
