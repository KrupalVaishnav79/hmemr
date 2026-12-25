using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace Hmemr.Core.Repositories.Sql;

public class SqlPatientRepository : IPatientRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlPatientRepository(HmemrSqlDbContext db) => _db = db;

    public async Task<List<Patient>> GetAllAsync(string? search = null)
    {
        var query = _db.Patients.Where(p => p.IsActive);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(p =>
                p.FirstName.ToLower().Contains(s) ||
                p.MiddleName.ToLower().Contains(s) ||
                p.LastName.ToLower().Contains(s) ||
                p.PatientCode.ToLower().Contains(s) ||
                p.PhoneNumber.ToLower().Contains(s) ||
                p.PANNumber.ToLower().Contains(s));
        }
        return await query.OrderByDescending(p => p.CreatedAt).ToListAsync();
    }

    public Task<Patient?> GetByIdAsync(string id) =>
        _db.Patients.FirstOrDefaultAsync(p => p.Id == id && p.IsActive);

    public async Task<long> CountAsync() =>
        await _db.Patients.LongCountAsync(p => p.IsActive);

    public async Task<Patient> CreateAsync(Patient patient)
    {
        if (string.IsNullOrWhiteSpace(patient.Id)) patient.Id = ObjectId.GenerateNewId().ToString();
        _db.Patients.Add(patient);
        await _db.SaveChangesAsync();
        return patient;
    }

    public async Task<bool> UpdateAsync(string id, Patient patient)
    {
        var existing = await _db.Patients.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (existing == null) return false;
        patient.Id = id;
        _db.Patients.Update(patient);
        return await _db.SaveChangesAsync() > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var existing = await _db.Patients.FirstOrDefaultAsync(p => p.Id == id);
        if (existing == null) return false;
        existing.IsActive = false;
        existing.UpdatedAt = DateTime.UtcNow;
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlDoctorRepository : IDoctorRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlDoctorRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<Doctor>> GetAllAsync() =>
        _db.Doctors.Where(d => d.IsActive).OrderBy(d => d.FullName).ToListAsync();

    public Task<Doctor?> GetByIdAsync(string id) =>
        _db.Doctors.FirstOrDefaultAsync(d => d.Id == id && d.IsActive);

    public async Task<long> CountAsync() =>
        await _db.Doctors.LongCountAsync(d => d.IsActive);

    public async Task<Doctor> CreateAsync(Doctor doctor)
    {
        if (string.IsNullOrWhiteSpace(doctor.Id)) doctor.Id = ObjectId.GenerateNewId().ToString();
        _db.Doctors.Add(doctor);
        await _db.SaveChangesAsync();
        return doctor;
    }

    public async Task<bool> UpdateAsync(string id, Doctor doctor)
    {
        var existing = await _db.Doctors.AsNoTracking().FirstOrDefaultAsync(d => d.Id == id);
        if (existing == null) return false;
        doctor.Id = id;
        _db.Doctors.Update(doctor);
        return await _db.SaveChangesAsync() > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var existing = await _db.Doctors.FirstOrDefaultAsync(d => d.Id == id);
        if (existing == null) return false;
        existing.IsActive = false;
        existing.UpdatedAt = DateTime.UtcNow;
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlDepartmentRepository : IDepartmentRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlDepartmentRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<Department>> GetAllAsync() =>
        _db.Departments.Where(d => d.IsActive).OrderBy(d => d.Name).ToListAsync();

    public Task<Department?> GetByIdAsync(string id) =>
        _db.Departments.FirstOrDefaultAsync(d => d.Id == id && d.IsActive);

    public async Task<Department> CreateAsync(Department department)
    {
        if (string.IsNullOrWhiteSpace(department.Id)) department.Id = ObjectId.GenerateNewId().ToString();
        _db.Departments.Add(department);
        await _db.SaveChangesAsync();
        return department;
    }
}

public class SqlAppointmentRepository : IAppointmentRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlAppointmentRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<Appointment>> GetAllAsync(DateTime? date = null, string? doctorId = null, string? status = null)
    {
        var query = _db.Appointments.Where(a => a.IsActive);
        if (date.HasValue)
        {
            var start = date.Value.Date;
            var end = start.AddDays(1);
            query = query.Where(a => a.AppointmentDate >= start && a.AppointmentDate < end);
        }
        if (!string.IsNullOrWhiteSpace(doctorId)) query = query.Where(a => a.DoctorId == doctorId);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(a => a.Status == status);
        return query.OrderByDescending(a => a.AppointmentDate).ThenBy(a => a.TokenNumber).ToListAsync();
    }

    public Task<List<Appointment>> GetRecentAsync(int limit = 5) =>
        _db.Appointments.Where(a => a.IsActive).OrderByDescending(a => a.CreatedAt).Take(limit).ToListAsync();

    public Task<long> CountAsync() => _db.Appointments.LongCountAsync();

    public Task<long> CountByDoctorDateAsync(string doctorId, DateTime date)
    {
        var start = date.Date;
        var end = start.AddDays(1);
        return _db.Appointments.LongCountAsync(a => a.DoctorId == doctorId && a.AppointmentDate >= start && a.AppointmentDate < end);
    }

    public Task<long> CountByDateAsync(DateTime date)
    {
        var start = date.Date;
        var end = start.AddDays(1);
        return _db.Appointments.LongCountAsync(a => a.IsActive && a.AppointmentDate >= start && a.AppointmentDate < end);
    }

    public async Task<Appointment> CreateAsync(Appointment appointment)
    {
        if (string.IsNullOrWhiteSpace(appointment.Id)) appointment.Id = ObjectId.GenerateNewId().ToString();
        _db.Appointments.Add(appointment);
        await _db.SaveChangesAsync();
        return appointment;
    }

    public async Task<bool> UpdateStatusAsync(string id, string status)
    {
        var existing = await _db.Appointments.FirstOrDefaultAsync(a => a.Id == id);
        if (existing == null) return false;
        existing.Status = status;
        existing.UpdatedAt = DateTime.UtcNow;
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlClinicalNoteRepository : IClinicalNoteRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlClinicalNoteRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<ClinicalNote>> GetRecentAsync(int limit = 30) =>
        _db.ClinicalNotes.Where(n => n.IsActive).OrderByDescending(n => n.VisitDate).Take(limit).ToListAsync();

    public Task<List<ClinicalNote>> GetByPatientAsync(string patientId) =>
        _db.ClinicalNotes.Where(n => n.PatientId == patientId && n.IsActive).OrderByDescending(n => n.VisitDate).ToListAsync();

    public async Task<ClinicalNote> CreateAsync(ClinicalNote note)
    {
        if (string.IsNullOrWhiteSpace(note.Id)) note.Id = ObjectId.GenerateNewId().ToString();
        _db.ClinicalNotes.Add(note);
        await _db.SaveChangesAsync();
        return note;
    }
}

public class SqlBillRepository : IBillRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlBillRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<Bill>> GetAllAsync() =>
        _db.Bills.Where(b => b.IsActive).OrderByDescending(b => b.CreatedAt).ToListAsync();

    public Task<Bill?> GetByIdAsync(string id) =>
        _db.Bills.FirstOrDefaultAsync(b => b.Id == id && b.IsActive);

    public Task<long> CountAsync() => _db.Bills.LongCountAsync();

    public async Task<Bill> CreateAsync(Bill bill)
    {
        if (string.IsNullOrWhiteSpace(bill.Id)) bill.Id = ObjectId.GenerateNewId().ToString();
        _db.Bills.Add(bill);
        await _db.SaveChangesAsync();
        return bill;
    }

    public async Task<bool> RecordPaymentAsync(string id, decimal newPaidAmount, string paymentMode, string paymentStatus)
    {
        var existing = await _db.Bills.FirstOrDefaultAsync(b => b.Id == id);
        if (existing == null) return false;
        existing.PaidAmount = newPaidAmount;
        existing.PaymentMode = paymentMode;
        existing.PaymentStatus = paymentStatus;
        existing.UpdatedAt = DateTime.UtcNow;
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlUserRepository : IUserRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlUserRepository(HmemrSqlDbContext db) => _db = db;

    public Task<User?> GetByUsernameAsync(string username) =>
        _db.Users.FirstOrDefaultAsync(u => u.Username == username && u.IsActive);

    public Task<List<User>> GetAllAsync() =>
        _db.Users.Where(u => u.IsActive).OrderBy(u => u.FullName).ToListAsync();

    public Task<long> CountAsync() => _db.Users.LongCountAsync();

    public async Task<User> CreateAsync(User user)
    {
        if (string.IsNullOrWhiteSpace(user.Id)) user.Id = ObjectId.GenerateNewId().ToString();
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return user;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var existing = await _db.Users.FirstOrDefaultAsync(u => u.Id == id);
        if (existing == null) return false;
        existing.IsActive = false;
        existing.UpdatedAt = DateTime.UtcNow;
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlRoleRepository : IRoleRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlRoleRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<Role>> GetAllAsync() => _db.Roles.Where(r => r.IsActive).ToListAsync();
    public Task<Role?> GetByNameAsync(string name) => _db.Roles.FirstOrDefaultAsync(r => r.Name == name);
    public Task<long> CountAsync() => _db.Roles.LongCountAsync();

    public async Task CreateManyAsync(IEnumerable<Role> roles)
    {
        foreach (var r in roles)
        {
            if (string.IsNullOrWhiteSpace(r.Id)) r.Id = ObjectId.GenerateNewId().ToString();
        }
        _db.Roles.AddRange(roles);
        await _db.SaveChangesAsync();
    }
}

public class SqlSettingsRepository : ISettingsRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlSettingsRepository(HmemrSqlDbContext db) => _db = db;

    public async Task<HospitalSettings> GetAsync() =>
        await _db.Settings.FirstOrDefaultAsync() ?? new HospitalSettings();

    public async Task<HospitalSettings> SaveAsync(HospitalSettings settings)
    {
        var existing = await _db.Settings.AsNoTracking().FirstOrDefaultAsync();
        if (existing == null)
        {
            if (string.IsNullOrWhiteSpace(settings.Id)) settings.Id = ObjectId.GenerateNewId().ToString();
            _db.Settings.Add(settings);
            await _db.SaveChangesAsync();
            return settings;
        }
        settings.Id = existing.Id;
        settings.UpdatedAt = DateTime.UtcNow;
        _db.Settings.Update(settings);
        await _db.SaveChangesAsync();
        return settings;
    }
}

public class SqlBillingServiceItemRepository : IBillingServiceItemRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlBillingServiceItemRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<BillingServiceItem>> GetAllAsync() =>
        _db.BillingServiceItems.Where(s => s.IsActive).OrderBy(s => s.Category).ThenBy(s => s.ServiceName).ToListAsync();

    public Task<long> CountAsync() => _db.BillingServiceItems.LongCountAsync();

    public async Task<BillingServiceItem> CreateAsync(BillingServiceItem item)
    {
        if (string.IsNullOrWhiteSpace(item.Id)) item.Id = ObjectId.GenerateNewId().ToString();
        _db.BillingServiceItems.Add(item);
        await _db.SaveChangesAsync();
        return item;
    }

    public async Task CreateManyAsync(IEnumerable<BillingServiceItem> items)
    {
        foreach (var item in items)
        {
            if (string.IsNullOrWhiteSpace(item.Id)) item.Id = ObjectId.GenerateNewId().ToString();
        }
        _db.BillingServiceItems.AddRange(items);
        await _db.SaveChangesAsync();
    }
}

public class SqlPatientDepositRepository : IPatientDepositRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlPatientDepositRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<PatientDeposit>> GetAllAsync(string? patientId = null)
    {
        var query = _db.PatientDeposits.Where(d => d.IsActive);
        if (!string.IsNullOrWhiteSpace(patientId)) query = query.Where(d => d.PatientId == patientId);
        return query.OrderByDescending(d => d.CreatedAt).ToListAsync();
    }

    public Task<long> CountAsync() => _db.PatientDeposits.LongCountAsync();

    public async Task<PatientDeposit> CreateAsync(PatientDeposit deposit)
    {
        if (string.IsNullOrWhiteSpace(deposit.Id)) deposit.Id = ObjectId.GenerateNewId().ToString();
        _db.PatientDeposits.Add(deposit);
        await _db.SaveChangesAsync();
        return deposit;
    }
}

public class SqlLabRepository : ILabRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlLabRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<LabRequisition>> GetAllAsync(string? status = null)
    {
        var query = _db.LabRequisitions.Where(l => l.IsActive);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(l => l.Status == status);
        return query.OrderByDescending(l => l.CreatedAt).ToListAsync();
    }

    public Task<LabRequisition?> GetByIdAsync(string id) =>
        _db.LabRequisitions.FirstOrDefaultAsync(l => l.Id == id && l.IsActive);

    public Task<long> CountAsync() => _db.LabRequisitions.LongCountAsync();

    public async Task<LabRequisition> CreateAsync(LabRequisition req)
    {
        if (string.IsNullOrWhiteSpace(req.Id)) req.Id = ObjectId.GenerateNewId().ToString();
        _db.LabRequisitions.Add(req);
        await _db.SaveChangesAsync();
        return req;
    }

    public async Task<bool> UpdateAsync(string id, LabRequisition req)
    {
        var existing = await _db.LabRequisitions.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id);
        if (existing == null) return false;
        req.Id = id;
        _db.LabRequisitions.Update(req);
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlRadiologyRepository : IRadiologyRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlRadiologyRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<RadiologyRequisition>> GetAllAsync(string? status = null)
    {
        var query = _db.RadiologyRequisitions.Where(r => r.IsActive);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(r => r.Status == status);
        return query.OrderByDescending(r => r.CreatedAt).ToListAsync();
    }

    public Task<RadiologyRequisition?> GetByIdAsync(string id) =>
        _db.RadiologyRequisitions.FirstOrDefaultAsync(r => r.Id == id && r.IsActive);

    public Task<long> CountAsync() => _db.RadiologyRequisitions.LongCountAsync();

    public async Task<RadiologyRequisition> CreateAsync(RadiologyRequisition req)
    {
        if (string.IsNullOrWhiteSpace(req.Id)) req.Id = ObjectId.GenerateNewId().ToString();
        _db.RadiologyRequisitions.Add(req);
        await _db.SaveChangesAsync();
        return req;
    }

    public async Task<bool> UpdateAsync(string id, RadiologyRequisition req)
    {
        var existing = await _db.RadiologyRequisitions.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id);
        if (existing == null) return false;
        req.Id = id;
        _db.RadiologyRequisitions.Update(req);
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlMedicineRepository : IMedicineRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlMedicineRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<Medicine>> GetAllAsync() =>
        _db.Medicines.Where(m => m.IsActive).OrderBy(m => m.MedicineName).ToListAsync();

    public Task<Medicine?> GetByIdAsync(string id) =>
        _db.Medicines.FirstOrDefaultAsync(m => m.Id == id && m.IsActive);

    public Task<long> CountAsync() => _db.Medicines.LongCountAsync();

    public async Task<Medicine> CreateAsync(Medicine medicine)
    {
        if (string.IsNullOrWhiteSpace(medicine.Id)) medicine.Id = ObjectId.GenerateNewId().ToString();
        _db.Medicines.Add(medicine);
        await _db.SaveChangesAsync();
        return medicine;
    }

    public async Task CreateManyAsync(IEnumerable<Medicine> medicines)
    {
        foreach (var m in medicines)
        {
            if (string.IsNullOrWhiteSpace(m.Id)) m.Id = ObjectId.GenerateNewId().ToString();
        }
        _db.Medicines.AddRange(medicines);
        await _db.SaveChangesAsync();
    }

    public async Task<bool> UpdateAsync(string id, Medicine medicine)
    {
        var existing = await _db.Medicines.AsNoTracking().FirstOrDefaultAsync(m => m.Id == id);
        if (existing == null) return false;
        medicine.Id = id;
        _db.Medicines.Update(medicine);
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlPharmacyInvoiceRepository : IPharmacyInvoiceRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlPharmacyInvoiceRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<PharmacyInvoice>> GetAllAsync() =>
        _db.PharmacyInvoices.Where(p => p.IsActive).OrderByDescending(p => p.CreatedAt).ToListAsync();

    public Task<long> CountAsync() => _db.PharmacyInvoices.LongCountAsync();

    public async Task<PharmacyInvoice> CreateAsync(PharmacyInvoice invoice)
    {
        if (string.IsNullOrWhiteSpace(invoice.Id)) invoice.Id = ObjectId.GenerateNewId().ToString();
        _db.PharmacyInvoices.Add(invoice);
        await _db.SaveChangesAsync();
        return invoice;
    }
}

public class SqlWardBedRepository : IWardBedRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlWardBedRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<WardBed>> GetAllAsync() =>
        _db.WardBeds.Where(b => b.IsActive).OrderBy(b => b.WardName).ThenBy(b => b.BedCode).ToListAsync();

    public Task<WardBed?> GetByIdAsync(string id) =>
        _db.WardBeds.FirstOrDefaultAsync(b => b.Id == id && b.IsActive);

    public Task<long> CountAsync() => _db.WardBeds.LongCountAsync();

    public async Task<WardBed> CreateAsync(WardBed bed)
    {
        if (string.IsNullOrWhiteSpace(bed.Id)) bed.Id = ObjectId.GenerateNewId().ToString();
        _db.WardBeds.Add(bed);
        await _db.SaveChangesAsync();
        return bed;
    }

    public async Task CreateManyAsync(IEnumerable<WardBed> beds)
    {
        foreach (var b in beds)
        {
            if (string.IsNullOrWhiteSpace(b.Id)) b.Id = ObjectId.GenerateNewId().ToString();
        }
        _db.WardBeds.AddRange(beds);
        await _db.SaveChangesAsync();
    }

    public async Task<bool> UpdateAsync(string id, WardBed bed)
    {
        var existing = await _db.WardBeds.AsNoTracking().FirstOrDefaultAsync(b => b.Id == id);
        if (existing == null) return false;
        bed.Id = id;
        _db.WardBeds.Update(bed);
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlAdmissionRepository : IAdmissionRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlAdmissionRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<Admission>> GetAllAsync(string? status = null)
    {
        var query = _db.Admissions.Where(a => a.IsActive);
        if (!string.IsNullOrWhiteSpace(status)) query = query.Where(a => a.Status == status);
        return query.OrderByDescending(a => a.AdmissionDate).ToListAsync();
    }

    public Task<Admission?> GetByIdAsync(string id) =>
        _db.Admissions.FirstOrDefaultAsync(a => a.Id == id && a.IsActive);

    public Task<long> CountAsync() => _db.Admissions.LongCountAsync();

    public async Task<Admission> CreateAsync(Admission admission)
    {
        if (string.IsNullOrWhiteSpace(admission.Id)) admission.Id = ObjectId.GenerateNewId().ToString();
        _db.Admissions.Add(admission);
        await _db.SaveChangesAsync();
        return admission;
    }

    public async Task<bool> UpdateAsync(string id, Admission admission)
    {
        var existing = await _db.Admissions.AsNoTracking().FirstOrDefaultAsync(a => a.Id == id);
        if (existing == null) return false;
        admission.Id = id;
        _db.Admissions.Update(admission);
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlInventoryItemRepository : IInventoryItemRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlInventoryItemRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<InventoryItem>> GetAllAsync() =>
        _db.InventoryItems.Where(i => i.IsActive).OrderBy(i => i.ItemName).ToListAsync();

    public Task<InventoryItem?> GetByIdAsync(string id) =>
        _db.InventoryItems.FirstOrDefaultAsync(i => i.Id == id && i.IsActive);

    public Task<long> CountAsync() => _db.InventoryItems.LongCountAsync();

    public async Task<InventoryItem> CreateAsync(InventoryItem item)
    {
        if (string.IsNullOrWhiteSpace(item.Id)) item.Id = ObjectId.GenerateNewId().ToString();
        _db.InventoryItems.Add(item);
        await _db.SaveChangesAsync();
        return item;
    }

    public async Task CreateManyAsync(IEnumerable<InventoryItem> items)
    {
        foreach (var i in items)
        {
            if (string.IsNullOrWhiteSpace(i.Id)) i.Id = ObjectId.GenerateNewId().ToString();
        }
        _db.InventoryItems.AddRange(items);
        await _db.SaveChangesAsync();
    }

    public async Task<bool> UpdateAsync(string id, InventoryItem item)
    {
        var existing = await _db.InventoryItems.AsNoTracking().FirstOrDefaultAsync(i => i.Id == id);
        if (existing == null) return false;
        item.Id = id;
        _db.InventoryItems.Update(item);
        return await _db.SaveChangesAsync() > 0;
    }
}

public class SqlPurchaseOrderRepository : IPurchaseOrderRepository
{
    private readonly HmemrSqlDbContext _db;
    public SqlPurchaseOrderRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<PurchaseOrder>> GetAllAsync() =>
        _db.PurchaseOrders.Where(p => p.IsActive).OrderByDescending(p => p.CreatedAt).ToListAsync();

    public Task<PurchaseOrder?> GetByIdAsync(string id) =>
        _db.PurchaseOrders.FirstOrDefaultAsync(p => p.Id == id && p.IsActive);

    public Task<long> CountAsync() => _db.PurchaseOrders.LongCountAsync();

    public async Task<PurchaseOrder> CreateAsync(PurchaseOrder po)
    {
        if (string.IsNullOrWhiteSpace(po.Id)) po.Id = ObjectId.GenerateNewId().ToString();
        _db.PurchaseOrders.Add(po);
        await _db.SaveChangesAsync();
        return po;
    }

    public async Task<bool> UpdateAsync(string id, PurchaseOrder po)
    {
        var existing = await _db.PurchaseOrders.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id);
        if (existing == null) return false;
        po.Id = id;
        _db.PurchaseOrders.Update(po);
        return await _db.SaveChangesAsync() > 0;
    }
}
