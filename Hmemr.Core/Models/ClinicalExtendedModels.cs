namespace Hmemr.Core.Models;

public class EmergencyCase : BaseEntity
{
    public string ErNumber { get; set; } = string.Empty; // ER-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string TriageLevel { get; set; } = "Yellow"; // Red (Critical), Yellow (Urgent), Green (Non-Urgent)
    public string ModeOfArrival { get; set; } = "Walk-in"; // Walk-in, Ambulance, Police
    public string ChiefComplaint { get; set; } = string.Empty;
    public string Vitals { get; set; } = string.Empty;
    public string TreatmentNotes { get; set; } = string.Empty;
    public string Disposition { get; set; } = "UnderObservation"; // UnderObservation, AdmittedToIPD, Discharged, Referred
    public DateTime ArrivalTime { get; set; } = DateTime.UtcNow;
}

public class OtBooking : BaseEntity
{
    public string OtNumber { get; set; } = string.Empty; // OT-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string ProcedureName { get; set; } = string.Empty;
    public string OtRoom { get; set; } = "OT-1";
    public string SurgeonName { get; set; } = string.Empty;
    public string AnesthetistName { get; set; } = string.Empty;
    public DateTime ScheduledDate { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Scheduled"; // Scheduled, InProgress, Completed, Cancelled
    public string PreOpNotes { get; set; } = string.Empty;
    public string PostOpNotes { get; set; } = string.Empty;
}

public class MaternityRecord : BaseEntity
{
    public string RecordNumber { get; set; } = string.Empty; // MAT-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public int Gravida { get; set; } = 1;
    public int Para { get; set; } = 0;
    public string DeliveryType { get; set; } = "Normal"; // Normal, C-Section, Assisted, ANC Visit
    public DateTime? DeliveryDate { get; set; }
    public string BabyGender { get; set; } = string.Empty;
    public string BabyWeightKg { get; set; } = string.Empty;
    public string ApgarScore { get; set; } = string.Empty;
    public string DoctorName { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}
