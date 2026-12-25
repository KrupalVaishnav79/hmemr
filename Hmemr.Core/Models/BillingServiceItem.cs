namespace Hmemr.Core.Models;

public class BillingServiceItem : BaseEntity
{
    public string ServiceCode { get; set; } = string.Empty; // e.g., SRV-001
    public string ServiceName { get; set; } = string.Empty;
    public string Category { get; set; } = "Lab"; // Consultation, Lab, Radiology, Procedure, BedCharge, Other
    public decimal Price { get; set; }
    public decimal TaxPercent { get; set; }
}
