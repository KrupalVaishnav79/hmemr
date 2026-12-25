using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class PharmacyService
{
    private readonly IMedicineRepository _medicines;
    private readonly IPharmacyInvoiceRepository _invoices;
    private readonly IPatientRepository _patients;

    public PharmacyService(
        IMedicineRepository medicines,
        IPharmacyInvoiceRepository invoices,
        IPatientRepository patients)
    {
        _medicines = medicines;
        _invoices = invoices;
        _patients = patients;
    }

    public Task<List<Medicine>> GetMedicinesAsync() => _medicines.GetAllAsync();

    public async Task<Medicine> AddMedicineAsync(Medicine medicine)
    {
        var count = await _medicines.CountAsync();
        if (string.IsNullOrWhiteSpace(medicine.MedicineCode))
            medicine.MedicineCode = $"MED-{(count + 1):D3}";
        medicine.CreatedAt = DateTime.UtcNow;
        medicine.UpdatedAt = DateTime.UtcNow;
        medicine.IsActive = true;
        return await _medicines.CreateAsync(medicine);
    }

    public async Task<Medicine?> RestockMedicineAsync(string id, int addQuantity)
    {
        var med = await _medicines.GetByIdAsync(id);
        if (med == null) return null;
        med.StockQuantity += addQuantity;
        med.UpdatedAt = DateTime.UtcNow;
        await _medicines.UpdateAsync(id, med);
        return med;
    }

    public Task<List<PharmacyInvoice>> GetInvoicesAsync() => _invoices.GetAllAsync();

    public async Task<PharmacyInvoice> DispenseAsync(PharmacyInvoice invoice)
    {
        var patient = await _patients.GetByIdAsync(invoice.PatientId);
        if (patient != null)
        {
            invoice.PatientName = patient.FullName;
            invoice.PatientCode = patient.PatientCode;
        }

        // Deduct stock from each dispensed medicine
        foreach (var item in invoice.Items)
        {
            if (string.IsNullOrWhiteSpace(item.MedicineId)) continue;
            var med = await _medicines.GetByIdAsync(item.MedicineId);
            if (med != null)
            {
                item.MedicineName = med.MedicineName;
                item.BatchNumber = med.BatchNumber;
                if (item.UnitPrice <= 0) item.UnitPrice = med.UnitPrice;
                med.StockQuantity = Math.Max(0, med.StockQuantity - item.Quantity);
                med.UpdatedAt = DateTime.UtcNow;
                await _medicines.UpdateAsync(med.Id, med);
            }
        }

        invoice.SubTotal = invoice.Items.Sum(i => i.Quantity * i.UnitPrice);
        invoice.TotalAmount = Math.Max(0, invoice.SubTotal - invoice.Discount);
        if (invoice.PaidAmount <= 0) invoice.PaidAmount = invoice.TotalAmount;

        var count = await _invoices.CountAsync();
        invoice.InvoiceNumber = $"PHM-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        invoice.CreatedAt = DateTime.UtcNow;
        invoice.UpdatedAt = DateTime.UtcNow;
        invoice.IsActive = true;

        return await _invoices.CreateAsync(invoice);
    }
}
