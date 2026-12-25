namespace Hmemr.Core.Models;

public class PurchaseOrderItem
{
    public string InventoryItemId { get; set; } = string.Empty;
    public string ItemName { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; }
    public decimal Total => Quantity * UnitPrice;
}

public class PurchaseOrder : BaseEntity
{
    public string PONumber { get; set; } = string.Empty; // PO-2026-0001
    public string VendorName { get; set; } = string.Empty;
    public string VendorPhone { get; set; } = string.Empty;
    public List<PurchaseOrderItem> Items { get; set; } = new();
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Received, Cancelled
    public DateTime? ReceivedDate { get; set; }
}
