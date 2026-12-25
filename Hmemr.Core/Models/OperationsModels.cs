namespace Hmemr.Core.Models;

public class VaccinationRecord : BaseEntity
{
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string VaccineName { get; set; } = string.Empty;
    public string DoseNumber { get; set; } = "Dose 1";
    public DateTime GivenDate { get; set; } = DateTime.UtcNow;
    public DateTime? NextDueDate { get; set; }
    public string AdministeredBy { get; set; } = string.Empty;
}

public class WardSupplyRequest : BaseEntity
{
    public string RequestNumber { get; set; } = string.Empty; // WSR-2026-0001
    public string WardName { get; set; } = "General Ward";
    public string ItemName { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public string Status { get; set; } = "Requested"; // Requested, Issued
    public string RequestedBy { get; set; } = string.Empty;
}

public class CssdLog : BaseEntity
{
    public string BatchCode { get; set; } = string.Empty; // CSSD-2026-0001
    public string InstrumentSet { get; set; } = string.Empty;
    public string SterilizationMethod { get; set; } = "Autoclave"; // Autoclave, EO Gas, Plasma
    public string SterilizedBy { get; set; } = string.Empty;
    public DateTime SterilizedAt { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Sterilized"; // Sterilized, Issued
}

public class FixedAsset : BaseEntity
{
    public string AssetCode { get; set; } = string.Empty; // AST-001
    public string AssetName { get; set; } = string.Empty;
    public string Category { get; set; } = "Medical Equipment"; // Medical Equipment, IT, Furniture, Vehicle
    public string Department { get; set; } = string.Empty;
    public DateTime PurchaseDate { get; set; } = DateTime.UtcNow;
    public decimal PurchaseCost { get; set; }
    public string Status { get; set; } = "Active"; // Active, Maintenance, Retired
}
