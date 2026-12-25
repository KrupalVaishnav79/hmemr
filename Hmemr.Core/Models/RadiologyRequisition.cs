namespace Hmemr.Core.Models;

public class RadiologyRequisition : BaseEntity
{
    public string ImagingNumber { get; set; } = string.Empty; // RAD-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string? DoctorId { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public string ImagingType { get; set; } = "X-Ray"; // X-Ray, Ultrasound, CT Scan, MRI, ECG
    public string ImagingItemName { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending"; // Pending, Scanned, Reported
    public string ReportText { get; set; } = string.Empty;
    public string Impression { get; set; } = string.Empty;
    public string ReportedBy { get; set; } = string.Empty;
    public DateTime? ReportedAt { get; set; }
}
