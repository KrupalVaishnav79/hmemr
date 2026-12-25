namespace Hmemr.Core.Models;

public class PharmacySaleItem
{
    public string MedicineId { get; set; } = string.Empty;
    public string MedicineName { get; set; } = string.Empty;
    public string BatchNumber { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; }
    public decimal Total => Quantity * UnitPrice;
}

public class PharmacyInvoice : BaseEntity
{
    public string InvoiceNumber { get; set; } = string.Empty; // PHM-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string DoctorName { get; set; } = string.Empty;
    public List<PharmacySaleItem> Items { get; set; } = new();
    public decimal SubTotal { get; set; }
    public decimal Discount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public string PaymentMode { get; set; } = "Cash";
    public string DispensedBy { get; set; } = string.Empty;
}
