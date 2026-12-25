using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using MongoDB.Driver;

namespace Hmemr.Core.Services;

public class BillingService
{
    private readonly MongoDbContext _db;

    public BillingService(MongoDbContext db)
    {
        _db = db;
    }

    public async Task<List<Bill>> GetAllAsync() =>
        await _db.Bills.Find(b => b.IsActive)
            .SortByDescending(b => b.CreatedAt)
            .ToListAsync();

    public async Task<Bill?> GetByIdAsync(string id) =>
        await _db.Bills.Find(b => b.Id == id && b.IsActive).FirstOrDefaultAsync();

    public async Task<Bill> CreateAsync(Bill bill)
    {
        var patient = await _db.Patients.Find(p => p.Id == bill.PatientId).FirstOrDefaultAsync();
        if (patient != null)
        {
            bill.PatientName = patient.FullName;
            bill.PatientCode = patient.PatientCode;
        }

        var settings = await _db.Settings.Find(_ => true).FirstOrDefaultAsync();
        var taxRate = settings?.TaxRatePercent ?? 0;

        bill.SubTotal = bill.Items.Sum(i => i.Quantity * i.UnitPrice);
        var taxable = Math.Max(0, bill.SubTotal - bill.Discount);
        bill.TaxAmount = Math.Round(taxable * (taxRate / 100m), 2);
        bill.TotalAmount = taxable + bill.TaxAmount;

        if (bill.PaidAmount >= bill.TotalAmount)
            bill.PaymentStatus = "Paid";
        else if (bill.PaidAmount > 0)
            bill.PaymentStatus = "Partial";
        else
            bill.PaymentStatus = "Pending";

        var count = await _db.Bills.CountDocumentsAsync(_ => true);
        bill.InvoiceNumber = $"INV-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        bill.CreatedAt = DateTime.UtcNow;
        bill.UpdatedAt = DateTime.UtcNow;
        bill.IsActive = true;

        await _db.Bills.InsertOneAsync(bill);
        return bill;
    }

    public async Task<bool> RecordPaymentAsync(string id, decimal paidAmount, string paymentMode)
    {
        var bill = await GetByIdAsync(id);
        if (bill == null) return false;

        var newPaid = bill.PaidAmount + paidAmount;
        var status = newPaid >= bill.TotalAmount ? "Paid" : (newPaid > 0 ? "Partial" : "Pending");

        var update = Builders<Bill>.Update
            .Set(b => b.PaidAmount, newPaid)
            .Set(b => b.PaymentMode, paymentMode)
            .Set(b => b.PaymentStatus, status)
            .Set(b => b.UpdatedAt, DateTime.UtcNow);

        var result = await _db.Bills.UpdateOneAsync(b => b.Id == id, update);
        return result.ModifiedCount > 0;
    }
}
