namespace Hmemr.Core.Models;

public class BillItem
{
    public string ServiceName { get; set; } = string.Empty;
    public string Category { get; set; } = "Consultation"; // Consultation, Lab, Radiology, Procedure, Pharmacy, Other
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; }
    public decimal Total => Quantity * UnitPrice;
}

public class Bill : BaseEntity
{
    public string InvoiceNumber { get; set; } = string.Empty; // e.g., INV-2026-0001
    public string BillType { get; set; } = "OPD";             // OPD, IPD, Provisional
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string? AppointmentId { get; set; }
    public List<BillItem> Items { get; set; } = new();
    public decimal SubTotal { get; set; }
    public decimal Discount { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal DepositDeducted { get; set; }
    public decimal PaidAmount { get; set; }
    public string PaymentStatus { get; set; } = "Pending"; // Pending, Partial, Paid
    public string PaymentMode { get; set; } = "Cash";      // Cash, Card, UPI, Insurance
    public string Remarks { get; set; } = string.Empty;
    public string BilledBy { get; set; } = string.Empty;
}
