namespace Hmemr.Core.Models;

public class Medicine : BaseEntity
{
    public string MedicineCode { get; set; } = string.Empty; // MED-001
    public string MedicineName { get; set; } = string.Empty;
    public string GenericName { get; set; } = string.Empty;
    public string Category { get; set; } = "Tablet"; // Tablet, Capsule, Syrup, Injection, Ointment, Other
    public string BatchNumber { get; set; } = string.Empty;
    public DateTime ExpiryDate { get; set; } = DateTime.UtcNow.AddYears(1);
    public int StockQuantity { get; set; }
    public int ReorderLevel { get; set; } = 20;
    public decimal UnitPrice { get; set; }
}
