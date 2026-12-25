using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class BillingService
{
    private readonly IBillRepository _bills;
    private readonly IPatientRepository _patients;
    private readonly ISettingsRepository _settings;

    public BillingService(IBillRepository bills, IPatientRepository patients, ISettingsRepository settings)
    {
        _bills = bills;
        _patients = patients;
        _settings = settings;
    }

    public Task<List<Bill>> GetAllAsync() => _bills.GetAllAsync();
    public Task<Bill?> GetByIdAsync(string id) => _bills.GetByIdAsync(id);

    public async Task<Bill> CreateAsync(Bill bill)
    {
        var patient = await _patients.GetByIdAsync(bill.PatientId);
        if (patient != null)
        {
            bill.PatientName = patient.FullName;
            bill.PatientCode = patient.PatientCode;
        }

        var settings = await _settings.GetAsync();
        var taxRate = settings.TaxRatePercent;

        bill.SubTotal = bill.Items.Sum(i => i.Quantity * i.UnitPrice);
        var taxable = Math.Max(0, bill.SubTotal - bill.Discount);
        bill.TaxAmount = Math.Round(taxable * (taxRate / 100m), 2);
        bill.TotalAmount = taxable + bill.TaxAmount;

        bill.PaymentStatus = bill.PaidAmount >= bill.TotalAmount ? "Paid" : (bill.PaidAmount > 0 ? "Partial" : "Pending");

        var count = await _bills.CountAsync();
        bill.InvoiceNumber = $"INV-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        bill.CreatedAt = DateTime.UtcNow;
        bill.UpdatedAt = DateTime.UtcNow;
        bill.IsActive = true;

        return await _bills.CreateAsync(bill);
    }

    public async Task<bool> RecordPaymentAsync(string id, decimal paidAmount, string paymentMode)
    {
        var bill = await _bills.GetByIdAsync(id);
        if (bill == null) return false;

        var newPaid = bill.PaidAmount + paidAmount;
        var status = newPaid >= bill.TotalAmount ? "Paid" : (newPaid > 0 ? "Partial" : "Pending");
        return await _bills.RecordPaymentAsync(id, newPaid, paymentMode, status);
    }
}
