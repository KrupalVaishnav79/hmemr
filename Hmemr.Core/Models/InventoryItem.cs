namespace Hmemr.Core.Models;

public class InventoryItem : BaseEntity
{
    public string ItemCode { get; set; } = string.Empty; // ITM-001
    public string ItemName { get; set; } = string.Empty;
    public string Category { get; set; } = "Consumable"; // Consumable, Surgical, Equipment, Stationery, Other
    public string Unit { get; set; } = "Box";
    public int StockQuantity { get; set; }
    public int ReorderLevel { get; set; } = 10;
    public decimal UnitPrice { get; set; }
}
