namespace Hmemr.Core.Models;

public class AccountingVoucher : BaseEntity
{
    public string VoucherNumber { get; set; } = string.Empty; // VCH-2026-0001
    public string VoucherType { get; set; } = "Expense";     // Income, Expense
    public string Category { get; set; } = "Utilities";      // Utilities, Salary, Maintenance, Pharmacy, Consultation, Other
    public decimal Amount { get; set; }
    public string PaymentMode { get; set; } = "Bank";
    public string Description { get; set; } = string.Empty;
    public DateTime VoucherDate { get; set; } = DateTime.UtcNow;
    public string CreatedBy { get; set; } = string.Empty;
}

public class PayrollRecord : BaseEntity
{
    public string PaySlipNumber { get; set; } = string.Empty; // PAY-2026-0001
    public string EmployeeName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string MonthYear { get; set; } = string.Empty; // e.g., 2026-12
    public decimal BasicSalary { get; set; }
    public decimal Allowances { get; set; }
    public decimal Deductions { get; set; }
    public decimal NetSalary { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Paid
}

public class DoctorIncentive : BaseEntity
{
    public string DoctorId { get; set; } = string.Empty;
    public string DoctorName { get; set; } = string.Empty;
    public string Period { get; set; } = string.Empty;
    public decimal TotalBilledAmount { get; set; }
    public decimal CommissionPercent { get; set; } = 20;
    public decimal IncentiveAmount { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Paid
}

public class InsuranceClaim : BaseEntity
{
    public string ClaimNumber { get; set; } = string.Empty; // CLM-2026-0001
    public string PatientId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;
    public string PatientCode { get; set; } = string.Empty;
    public string ProviderName { get; set; } = string.Empty;
    public string PolicyNumber { get; set; } = string.Empty;
    public decimal ClaimedAmount { get; set; }
    public decimal ApprovedAmount { get; set; }
    public string Status { get; set; } = "Submitted"; // Submitted, Approved, Settled, Rejected
    public string Remarks { get; set; } = string.Empty;
}

public class SsuScheme : BaseEntity
{
    public string SchemeName { get; set; } = string.Empty; // e.g., Senior Citizen, BPL Charity
    public decimal DiscountPercent { get; set; }
    public string Description { get; set; } = string.Empty;
}
