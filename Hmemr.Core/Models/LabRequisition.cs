namespace Hmemr.Core.Models;

public class LabResultItem
{
    public string ParameterName { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string Unit { get; set; } = string.Empty;
    public string NormalRange { get; set; } = string.Empty;
    public bool IsAbnormal { get; set; }
}

public class LabRequisition : BaseEntity
{
    public string RequisitionNumber { get; set; } = string.Empty; // LAB-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string? DoctorId { get; set; }
    public string DoctorName { get; set; } = string.Empty;
    public string TestName { get; set; } = string.Empty;
    public string SpecimenType { get; set; } = "Blood"; // Blood, Urine, Stool, Swab, Other
    public string SampleCode { get; set; } = string.Empty;
    public DateTime? SampleCollectedAt { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, SampleCollected, ResultAdded, Verified
    public List<LabResultItem> Results { get; set; } = new();
    public string Comments { get; set; } = string.Empty;
    public string VerifiedBy { get; set; } = string.Empty;
    public DateTime? VerifiedAt { get; set; }
}
