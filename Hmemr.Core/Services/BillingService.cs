using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class BillingService
{
    private readonly IBillRepository _bills;
    private readonly IPatientRepository _patients;
    private readonly ISettingsRepository _settings;
    private readonly IBillingServiceItemRepository _serviceItems;
    private readonly IPatientDepositRepository _deposits;

    public BillingService(
        IBillRepository bills,
        IPatientRepository patients,
        ISettingsRepository settings,
        IBillingServiceItemRepository serviceItems,
        IPatientDepositRepository deposits)
    {
        _bills = bills;
        _patients = patients;
        _settings = settings;
        _serviceItems = serviceItems;
        _deposits = deposits;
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

        // If deducting from patient's deposit balance, record a Deducted deposit entry
        if (bill.DepositDeducted > 0)
        {
            var balance = await GetPatientDepositBalanceAsync(bill.PatientId);
            var deduct = Math.Min(bill.DepositDeducted, Math.Min(balance, bill.TotalAmount));
            bill.DepositDeducted = deduct;
            if (deduct > 0)
            {
                await AddDepositAsync(new PatientDeposit
                {
                    PatientId = bill.PatientId,
                    Amount = deduct,
                    DepositType = "Deducted",
                    PaymentMode = "Deposit",
                    Remarks = $"Deducted against invoice",
                    ReceivedBy = bill.BilledBy
                });
            }
        }

        var effectivePaid = bill.PaidAmount + bill.DepositDeducted;
        bill.PaidAmount = effectivePaid;
        bill.PaymentStatus = effectivePaid >= bill.TotalAmount ? "Paid" : (effectivePaid > 0 ? "Partial" : "Pending");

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

    // Service Price Master
    public Task<List<BillingServiceItem>> GetServiceItemsAsync() => _serviceItems.GetAllAsync();

    public async Task<BillingServiceItem> CreateServiceItemAsync(BillingServiceItem item)
    {
        var count = await _serviceItems.CountAsync();
        if (string.IsNullOrWhiteSpace(item.ServiceCode))
            item.ServiceCode = $"SRV-{(count + 1):D3}";
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        item.IsActive = true;
        return await _serviceItems.CreateAsync(item);
    }

    // Patient Deposits / Advance
    public Task<List<PatientDeposit>> GetDepositsAsync(string? patientId = null) =>
        _deposits.GetAllAsync(patientId);

    public async Task<decimal> GetPatientDepositBalanceAsync(string patientId)
    {
        var list = await _deposits.GetAllAsync(patientId);
        decimal balance = 0;
        foreach (var d in list)
        {
            if (d.DepositType == "Deposit") balance += d.Amount;
            else if (d.DepositType == "Refund" || d.DepositType == "Deducted") balance -= d.Amount;
        }
        return Math.Max(0, balance);
    }

    public async Task<PatientDeposit> AddDepositAsync(PatientDeposit deposit)
    {
        var patient = await _patients.GetByIdAsync(deposit.PatientId);
        if (patient != null)
        {
            deposit.PatientName = patient.FullName;
            deposit.PatientCode = patient.PatientCode;
        }

        var count = await _deposits.CountAsync();
        deposit.ReceiptNumber = $"DEP-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        deposit.CreatedAt = DateTime.UtcNow;
        deposit.UpdatedAt = DateTime.UtcNow;
        deposit.IsActive = true;

        return await _deposits.CreateAsync(deposit);
    }
}
