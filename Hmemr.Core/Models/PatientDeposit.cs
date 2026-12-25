namespace Hmemr.Core.Models;

public class PatientDeposit : BaseEntity
{
    public string ReceiptNumber { get; set; } = string.Empty; // DEP-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string DepositType { get; set; } = "Deposit"; // Deposit, Refund, Deducted
    public string PaymentMode { get; set; } = "Cash";
    public string Remarks { get; set; } = string.Empty;
    public string ReceivedBy { get; set; } = string.Empty;
}
