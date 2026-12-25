namespace Hmemr.Core.Models;

public class NursingNoteItem
{
    public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
    public string NurseName { get; set; } = string.Empty;
    public string Vitals { get; set; } = string.Empty;
    public string Note { get; set; } = string.Empty;
}

public class DischargeSummaryInfo
{
    public string FinalDiagnosis { get; set; } = string.Empty;
    public string TreatmentGiven { get; set; } = string.Empty;
    public string ConditionAtDischarge { get; set; } = "Stable";
    public string DischargeMedications { get; set; } = string.Empty;
    public string FollowUpInstructions { get; set; } = string.Empty;
}

public class Admission : BaseEntity
{
    public string AdmissionNumber { get; set; } = string.Empty; // IPD-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string DoctorId { get; set; } = string.Empty;
    public string DoctorName { get; set; } = string.Empty;
    public string BedId { get; set; } = string.Empty;
    public string WardName { get; set; } = string.Empty;
    public string BedCode { get; set; } = string.Empty;
    public decimal DailyBedRate { get; set; }
    public DateTime AdmissionDate { get; set; } = DateTime.UtcNow;
    public DateTime? DischargeDate { get; set; }
    public string AdmissionReason { get; set; } = string.Empty;
    public string Status { get; set; } = "Admitted"; // Admitted, Discharged
    public List<NursingNoteItem> NursingNotes { get; set; } = new();
    public DischargeSummaryInfo? DischargeSummary { get; set; }
}
