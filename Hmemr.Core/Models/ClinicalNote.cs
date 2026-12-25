namespace Hmemr.Core.Models;

public class VitalSigns
{
    public string BloodPressure { get; set; } = string.Empty;   // e.g., 120/80
    public string Temperature { get; set; } = string.Empty;     // e.g., 98.6 F
    public string Pulse { get; set; } = string.Empty;           // e.g., 72 bpm
    public string Weight { get; set; } = string.Empty;          // e.g., 68 kg
    public string Height { get; set; } = string.Empty;          // e.g., 170 cm
    public string SpO2 { get; set; } = string.Empty;            // e.g., 98%
    public string RespiratoryRate { get; set; } = string.Empty; // e.g., 16 /min
}

public class PrescriptionItem
{
    public string MedicineName { get; set; } = string.Empty;
    public string Dosage { get; set; } = string.Empty;       // e.g., 500mg
    public string Frequency { get; set; } = string.Empty;    // e.g., 1-0-1
    public string Duration { get; set; } = string.Empty;     // e.g., 5 days
    public string Instructions { get; set; } = string.Empty; // e.g., After food
}

public class ClinicalNote : BaseEntity
{
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string DoctorId { get; set; } = string.Empty;
    public string DoctorName { get; set; } = string.Empty;
    public string? AppointmentId { get; set; }
    public DateTime VisitDate { get; set; } = DateTime.UtcNow;

    public string ChiefComplaint { get; set; } = string.Empty;
    public VitalSigns Vitals { get; set; } = new();
    public string Diagnosis { get; set; } = string.Empty;

    public List<string> Allergies { get; set; } = new();
    public List<string> ActiveProblems { get; set; } = new();
    public string PastMedicalHistory { get; set; } = string.Empty;
    public string FamilyHistory { get; set; } = string.Empty;
    public List<string> LabOrders { get; set; } = new();
    public List<string> RadiologyOrders { get; set; } = new();

    public List<PrescriptionItem> Prescriptions { get; set; } = new();
    public string Advice { get; set; } = string.Empty;
    public DateTime? FollowUpDate { get; set; }
}
