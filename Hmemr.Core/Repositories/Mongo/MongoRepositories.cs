using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace Hmemr.Core.Repositories.Mongo;

public class MongoPatientRepository : IPatientRepository
{
    private readonly MongoDbContext _db;
    public MongoPatientRepository(MongoDbContext db) => _db = db;

    public async Task<List<Patient>> GetAllAsync(string? search = null)
    {
        var filter = Builders<Patient>.Filter.Eq(p => p.IsActive, true);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var regex = new BsonRegularExpression(search, "i");
            filter &= Builders<Patient>.Filter.Or(
                Builders<Patient>.Filter.Regex(p => p.FirstName, regex),
                Builders<Patient>.Filter.Regex(p => p.MiddleName, regex),
                Builders<Patient>.Filter.Regex(p => p.LastName, regex),
                Builders<Patient>.Filter.Regex(p => p.PatientCode, regex),
                Builders<Patient>.Filter.Regex(p => p.PhoneNumber, regex),
                Builders<Patient>.Filter.Regex(p => p.PANNumber, regex)
            );
        }
        return await _db.Patients.Find(filter).SortByDescending(p => p.CreatedAt).ToListAsync();
    }

    public async Task<Patient?> GetByIdAsync(string id) =>
        await _db.Patients.Find(p => p.Id == id && p.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.Patients.CountDocumentsAsync(p => p.IsActive);

    public async Task<Patient> CreateAsync(Patient patient)
    {
        await _db.Patients.InsertOneAsync(patient);
        return patient;
    }

    public async Task<bool> UpdateAsync(string id, Patient patient)
    {
        patient.Id = id;
        var res = await _db.Patients.ReplaceOneAsync(p => p.Id == id, patient);
        return res.ModifiedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var update = Builders<Patient>.Update.Set(p => p.IsActive, false).Set(p => p.UpdatedAt, DateTime.UtcNow);
        var res = await _db.Patients.UpdateOneAsync(p => p.Id == id, update);
        return res.ModifiedCount > 0;
    }
}

public class MongoDoctorRepository : IDoctorRepository
{
    private readonly MongoDbContext _db;
    public MongoDoctorRepository(MongoDbContext db) => _db = db;

    public async Task<List<Doctor>> GetAllAsync() =>
        await _db.Doctors.Find(d => d.IsActive).SortBy(d => d.FullName).ToListAsync();

    public async Task<Doctor?> GetByIdAsync(string id) =>
        await _db.Doctors.Find(d => d.Id == id && d.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.Doctors.CountDocumentsAsync(d => d.IsActive);

    public async Task<Doctor> CreateAsync(Doctor doctor)
    {
        await _db.Doctors.InsertOneAsync(doctor);
        return doctor;
    }

    public async Task<bool> UpdateAsync(string id, Doctor doctor)
    {
        doctor.Id = id;
        var res = await _db.Doctors.ReplaceOneAsync(d => d.Id == id, doctor);
        return res.ModifiedCount > 0;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var update = Builders<Doctor>.Update.Set(d => d.IsActive, false).Set(d => d.UpdatedAt, DateTime.UtcNow);
        var res = await _db.Doctors.UpdateOneAsync(d => d.Id == id, update);
        return res.ModifiedCount > 0;
    }
}

public class MongoDepartmentRepository : IDepartmentRepository
{
    private readonly MongoDbContext _db;
    public MongoDepartmentRepository(MongoDbContext db) => _db = db;

    public async Task<List<Department>> GetAllAsync() =>
        await _db.Departments.Find(d => d.IsActive).SortBy(d => d.Name).ToListAsync();

    public async Task<Department?> GetByIdAsync(string id) =>
        await _db.Departments.Find(d => d.Id == id && d.IsActive).FirstOrDefaultAsync();

    public async Task<Department> CreateAsync(Department department)
    {
        await _db.Departments.InsertOneAsync(department);
        return department;
    }
}

public class MongoAppointmentRepository : IAppointmentRepository
{
    private readonly MongoDbContext _db;
    public MongoAppointmentRepository(MongoDbContext db) => _db = db;

    public async Task<List<Appointment>> GetAllAsync(DateTime? date = null, string? doctorId = null, string? status = null)
    {
        var filter = Builders<Appointment>.Filter.Eq(a => a.IsActive, true);
        if (date.HasValue)
        {
            var start = date.Value.Date;
            filter &= Builders<Appointment>.Filter.Gte(a => a.AppointmentDate, start) &
                      Builders<Appointment>.Filter.Lt(a => a.AppointmentDate, start.AddDays(1));
        }
        if (!string.IsNullOrWhiteSpace(doctorId))
            filter &= Builders<Appointment>.Filter.Eq(a => a.DoctorId, doctorId);
        if (!string.IsNullOrWhiteSpace(status))
            filter &= Builders<Appointment>.Filter.Eq(a => a.Status, status);

        return await _db.Appointments.Find(filter).SortByDescending(a => a.AppointmentDate).ThenBy(a => a.TokenNumber).ToListAsync();
    }

    public async Task<List<Appointment>> GetRecentAsync(int limit = 5) =>
        await _db.Appointments.Find(a => a.IsActive).SortByDescending(a => a.CreatedAt).Limit(limit).ToListAsync();

    public async Task<long> CountAsync() =>
        await _db.Appointments.CountDocumentsAsync(_ => true);

    public async Task<long> CountByDoctorDateAsync(string doctorId, DateTime date)
    {
        var start = date.Date;
        return await _db.Appointments.CountDocumentsAsync(a =>
            a.DoctorId == doctorId && a.AppointmentDate >= start && a.AppointmentDate < start.AddDays(1));
    }

    public async Task<long> CountByDateAsync(DateTime date)
    {
        var start = date.Date;
        return await _db.Appointments.CountDocumentsAsync(a =>
            a.IsActive && a.AppointmentDate >= start && a.AppointmentDate < start.AddDays(1));
    }

    public async Task<Appointment> CreateAsync(Appointment appointment)
    {
        await _db.Appointments.InsertOneAsync(appointment);
        return appointment;
    }

    public async Task<bool> UpdateStatusAsync(string id, string status)
    {
        var update = Builders<Appointment>.Update.Set(a => a.Status, status).Set(a => a.UpdatedAt, DateTime.UtcNow);
        var res = await _db.Appointments.UpdateOneAsync(a => a.Id == id, update);
        return res.ModifiedCount > 0;
    }
}

public class MongoClinicalNoteRepository : IClinicalNoteRepository
{
    private readonly MongoDbContext _db;
    public MongoClinicalNoteRepository(MongoDbContext db) => _db = db;

    public async Task<List<ClinicalNote>> GetRecentAsync(int limit = 30) =>
        await _db.ClinicalNotes.Find(n => n.IsActive).SortByDescending(n => n.VisitDate).Limit(limit).ToListAsync();

    public async Task<List<ClinicalNote>> GetByPatientAsync(string patientId) =>
        await _db.ClinicalNotes.Find(n => n.PatientId == patientId && n.IsActive).SortByDescending(n => n.VisitDate).ToListAsync();

    public async Task<ClinicalNote> CreateAsync(ClinicalNote note)
    {
        await _db.ClinicalNotes.InsertOneAsync(note);
        return note;
    }
}

public class MongoBillRepository : IBillRepository
{
    private readonly MongoDbContext _db;
    public MongoBillRepository(MongoDbContext db) => _db = db;

    public async Task<List<Bill>> GetAllAsync() =>
        await _db.Bills.Find(b => b.IsActive).SortByDescending(b => b.CreatedAt).ToListAsync();

    public async Task<Bill?> GetByIdAsync(string id) =>
        await _db.Bills.Find(b => b.Id == id && b.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.Bills.CountDocumentsAsync(_ => true);

    public async Task<Bill> CreateAsync(Bill bill)
    {
        await _db.Bills.InsertOneAsync(bill);
        return bill;
    }

    public async Task<bool> RecordPaymentAsync(string id, decimal newPaidAmount, string paymentMode, string paymentStatus)
    {
        var update = Builders<Bill>.Update
            .Set(b => b.PaidAmount, newPaidAmount)
            .Set(b => b.PaymentMode, paymentMode)
            .Set(b => b.PaymentStatus, paymentStatus)
            .Set(b => b.UpdatedAt, DateTime.UtcNow);
        var res = await _db.Bills.UpdateOneAsync(b => b.Id == id, update);
        return res.ModifiedCount > 0;
    }
}

public class MongoUserRepository : IUserRepository
{
    private readonly MongoDbContext _db;
    public MongoUserRepository(MongoDbContext db) => _db = db;

    public async Task<User?> GetByUsernameAsync(string username) =>
        await _db.Users.Find(u => u.Username == username && u.IsActive).FirstOrDefaultAsync();

    public async Task<List<User>> GetAllAsync() =>
        await _db.Users.Find(u => u.IsActive).SortBy(u => u.FullName).ToListAsync();

    public async Task<long> CountAsync() =>
        await _db.Users.CountDocumentsAsync(_ => true);

    public async Task<User> CreateAsync(User user)
    {
        await _db.Users.InsertOneAsync(user);
        return user;
    }

    public async Task<bool> DeleteAsync(string id)
    {
        var update = Builders<User>.Update.Set(u => u.IsActive, false).Set(u => u.UpdatedAt, DateTime.UtcNow);
        var res = await _db.Users.UpdateOneAsync(u => u.Id == id, update);
        return res.ModifiedCount > 0;
    }
}

public class MongoRoleRepository : IRoleRepository
{
    private readonly MongoDbContext _db;
    public MongoRoleRepository(MongoDbContext db) => _db = db;

    public async Task<List<Role>> GetAllAsync() =>
        await _db.Roles.Find(r => r.IsActive).ToListAsync();

    public async Task<Role?> GetByNameAsync(string name) =>
        await _db.Roles.Find(r => r.Name == name).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.Roles.CountDocumentsAsync(_ => true);

    public async Task CreateManyAsync(IEnumerable<Role> roles) =>
        await _db.Roles.InsertManyAsync(roles);
}

public class MongoSettingsRepository : ISettingsRepository
{
    private readonly MongoDbContext _db;
    public MongoSettingsRepository(MongoDbContext db) => _db = db;

    public async Task<HospitalSettings> GetAsync() =>
        await _db.Settings.Find(_ => true).FirstOrDefaultAsync() ?? new HospitalSettings();

    public async Task<HospitalSettings> SaveAsync(HospitalSettings settings)
    {
        var existing = await _db.Settings.Find(_ => true).FirstOrDefaultAsync();
        if (existing == null)
        {
            await _db.Settings.InsertOneAsync(settings);
            return settings;
        }
        settings.Id = existing.Id;
        settings.UpdatedAt = DateTime.UtcNow;
        await _db.Settings.ReplaceOneAsync(s => s.Id == existing.Id, settings);
        return settings;
    }
}

public class MongoBillingServiceItemRepository : IBillingServiceItemRepository
{
    private readonly MongoDbContext _db;
    public MongoBillingServiceItemRepository(MongoDbContext db) => _db = db;

    public async Task<List<BillingServiceItem>> GetAllAsync() =>
        await _db.BillingServiceItems.Find(s => s.IsActive).SortBy(s => s.Category).ThenBy(s => s.ServiceName).ToListAsync();

    public async Task<long> CountAsync() =>
        await _db.BillingServiceItems.CountDocumentsAsync(_ => true);

    public async Task<BillingServiceItem> CreateAsync(BillingServiceItem item)
    {
        await _db.BillingServiceItems.InsertOneAsync(item);
        return item;
    }

    public async Task CreateManyAsync(IEnumerable<BillingServiceItem> items) =>
        await _db.BillingServiceItems.InsertManyAsync(items);
}

public class MongoPatientDepositRepository : IPatientDepositRepository
{
    private readonly MongoDbContext _db;
    public MongoPatientDepositRepository(MongoDbContext db) => _db = db;

    public async Task<List<PatientDeposit>> GetAllAsync(string? patientId = null)
    {
        var filter = Builders<PatientDeposit>.Filter.Eq(d => d.IsActive, true);
        if (!string.IsNullOrWhiteSpace(patientId))
            filter &= Builders<PatientDeposit>.Filter.Eq(d => d.PatientId, patientId);
        return await _db.PatientDeposits.Find(filter).SortByDescending(d => d.CreatedAt).ToListAsync();
    }

    public async Task<long> CountAsync() =>
        await _db.PatientDeposits.CountDocumentsAsync(_ => true);

    public async Task<PatientDeposit> CreateAsync(PatientDeposit deposit)
    {
        await _db.PatientDeposits.InsertOneAsync(deposit);
        return deposit;
    }
}

public class MongoLabRepository : ILabRepository
{
    private readonly MongoDbContext _db;
    public MongoLabRepository(MongoDbContext db) => _db = db;

    public async Task<List<LabRequisition>> GetAllAsync(string? status = null)
    {
        var filter = Builders<LabRequisition>.Filter.Eq(l => l.IsActive, true);
        if (!string.IsNullOrWhiteSpace(status))
            filter &= Builders<LabRequisition>.Filter.Eq(l => l.Status, status);
        return await _db.LabRequisitions.Find(filter).SortByDescending(l => l.CreatedAt).ToListAsync();
    }

    public async Task<LabRequisition?> GetByIdAsync(string id) =>
        await _db.LabRequisitions.Find(l => l.Id == id && l.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.LabRequisitions.CountDocumentsAsync(_ => true);

    public async Task<LabRequisition> CreateAsync(LabRequisition req)
    {
        await _db.LabRequisitions.InsertOneAsync(req);
        return req;
    }

    public async Task<bool> UpdateAsync(string id, LabRequisition req)
    {
        req.Id = id;
        var res = await _db.LabRequisitions.ReplaceOneAsync(l => l.Id == id, req);
        return res.ModifiedCount > 0;
    }
}

public class MongoRadiologyRepository : IRadiologyRepository
{
    private readonly MongoDbContext _db;
    public MongoRadiologyRepository(MongoDbContext db) => _db = db;

    public async Task<List<RadiologyRequisition>> GetAllAsync(string? status = null)
    {
        var filter = Builders<RadiologyRequisition>.Filter.Eq(r => r.IsActive, true);
        if (!string.IsNullOrWhiteSpace(status))
            filter &= Builders<RadiologyRequisition>.Filter.Eq(r => r.Status, status);
        return await _db.RadiologyRequisitions.Find(filter).SortByDescending(r => r.CreatedAt).ToListAsync();
    }

    public async Task<RadiologyRequisition?> GetByIdAsync(string id) =>
        await _db.RadiologyRequisitions.Find(r => r.Id == id && r.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.RadiologyRequisitions.CountDocumentsAsync(_ => true);

    public async Task<RadiologyRequisition> CreateAsync(RadiologyRequisition req)
    {
        await _db.RadiologyRequisitions.InsertOneAsync(req);
        return req;
    }

    public async Task<bool> UpdateAsync(string id, RadiologyRequisition req)
    {
        req.Id = id;
        var res = await _db.RadiologyRequisitions.ReplaceOneAsync(r => r.Id == id, req);
        return res.ModifiedCount > 0;
    }
}

public class MongoMedicineRepository : IMedicineRepository
{
    private readonly MongoDbContext _db;
    public MongoMedicineRepository(MongoDbContext db) => _db = db;

    public async Task<List<Medicine>> GetAllAsync() =>
        await _db.Medicines.Find(m => m.IsActive).SortBy(m => m.MedicineName).ToListAsync();

    public async Task<Medicine?> GetByIdAsync(string id) =>
        await _db.Medicines.Find(m => m.Id == id && m.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.Medicines.CountDocumentsAsync(_ => true);

    public async Task<Medicine> CreateAsync(Medicine medicine)
    {
        await _db.Medicines.InsertOneAsync(medicine);
        return medicine;
    }

    public async Task CreateManyAsync(IEnumerable<Medicine> medicines) =>
        await _db.Medicines.InsertManyAsync(medicines);

    public async Task<bool> UpdateAsync(string id, Medicine medicine)
    {
        medicine.Id = id;
        var res = await _db.Medicines.ReplaceOneAsync(m => m.Id == id, medicine);
        return res.ModifiedCount > 0;
    }
}

public class MongoPharmacyInvoiceRepository : IPharmacyInvoiceRepository
{
    private readonly MongoDbContext _db;
    public MongoPharmacyInvoiceRepository(MongoDbContext db) => _db = db;

    public async Task<List<PharmacyInvoice>> GetAllAsync() =>
        await _db.PharmacyInvoices.Find(p => p.IsActive).SortByDescending(p => p.CreatedAt).ToListAsync();

    public async Task<long> CountAsync() =>
        await _db.PharmacyInvoices.CountDocumentsAsync(_ => true);

    public async Task<PharmacyInvoice> CreateAsync(PharmacyInvoice invoice)
    {
        await _db.PharmacyInvoices.InsertOneAsync(invoice);
        return invoice;
    }
}

public class MongoWardBedRepository : IWardBedRepository
{
    private readonly MongoDbContext _db;
    public MongoWardBedRepository(MongoDbContext db) => _db = db;

    public async Task<List<WardBed>> GetAllAsync() =>
        await _db.WardBeds.Find(b => b.IsActive).SortBy(b => b.WardName).ThenBy(b => b.BedCode).ToListAsync();

    public async Task<WardBed?> GetByIdAsync(string id) =>
        await _db.WardBeds.Find(b => b.Id == id && b.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.WardBeds.CountDocumentsAsync(_ => true);

    public async Task<WardBed> CreateAsync(WardBed bed)
    {
        await _db.WardBeds.InsertOneAsync(bed);
        return bed;
    }

    public async Task CreateManyAsync(IEnumerable<WardBed> beds) =>
        await _db.WardBeds.InsertManyAsync(beds);

    public async Task<bool> UpdateAsync(string id, WardBed bed)
    {
        bed.Id = id;
        var res = await _db.WardBeds.ReplaceOneAsync(b => b.Id == id, bed);
        return res.ModifiedCount > 0;
    }
}

public class MongoAdmissionRepository : IAdmissionRepository
{
    private readonly MongoDbContext _db;
    public MongoAdmissionRepository(MongoDbContext db) => _db = db;

    public async Task<List<Admission>> GetAllAsync(string? status = null)
    {
        var filter = Builders<Admission>.Filter.Eq(a => a.IsActive, true);
        if (!string.IsNullOrWhiteSpace(status))
            filter &= Builders<Admission>.Filter.Eq(a => a.Status, status);
        return await _db.Admissions.Find(filter).SortByDescending(a => a.AdmissionDate).ToListAsync();
    }

    public async Task<Admission?> GetByIdAsync(string id) =>
        await _db.Admissions.Find(a => a.Id == id && a.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.Admissions.CountDocumentsAsync(_ => true);

    public async Task<Admission> CreateAsync(Admission admission)
    {
        await _db.Admissions.InsertOneAsync(admission);
        return admission;
    }

    public async Task<bool> UpdateAsync(string id, Admission admission)
    {
        admission.Id = id;
        var res = await _db.Admissions.ReplaceOneAsync(a => a.Id == id, admission);
        return res.ModifiedCount > 0;
    }
}

public class MongoInventoryItemRepository : IInventoryItemRepository
{
    private readonly MongoDbContext _db;
    public MongoInventoryItemRepository(MongoDbContext db) => _db = db;

    public async Task<List<InventoryItem>> GetAllAsync() =>
        await _db.InventoryItems.Find(i => i.IsActive).SortBy(i => i.ItemName).ToListAsync();

    public async Task<InventoryItem?> GetByIdAsync(string id) =>
        await _db.InventoryItems.Find(i => i.Id == id && i.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.InventoryItems.CountDocumentsAsync(_ => true);

    public async Task<InventoryItem> CreateAsync(InventoryItem item)
    {
        await _db.InventoryItems.InsertOneAsync(item);
        return item;
    }

    public async Task CreateManyAsync(IEnumerable<InventoryItem> items) =>
        await _db.InventoryItems.InsertManyAsync(items);

    public async Task<bool> UpdateAsync(string id, InventoryItem item)
    {
        item.Id = id;
        var res = await _db.InventoryItems.ReplaceOneAsync(i => i.Id == id, item);
        return res.ModifiedCount > 0;
    }
}

public class MongoPurchaseOrderRepository : IPurchaseOrderRepository
{
    private readonly MongoDbContext _db;
    public MongoPurchaseOrderRepository(MongoDbContext db) => _db = db;

    public async Task<List<PurchaseOrder>> GetAllAsync() =>
        await _db.PurchaseOrders.Find(p => p.IsActive).SortByDescending(p => p.CreatedAt).ToListAsync();

    public async Task<PurchaseOrder?> GetByIdAsync(string id) =>
        await _db.PurchaseOrders.Find(p => p.Id == id && p.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _db.PurchaseOrders.CountDocumentsAsync(_ => true);

    public async Task<PurchaseOrder> CreateAsync(PurchaseOrder po)
    {
        await _db.PurchaseOrders.InsertOneAsync(po);
        return po;
    }

    public async Task<bool> UpdateAsync(string id, PurchaseOrder po)
    {
        po.Id = id;
        var res = await _db.PurchaseOrders.ReplaceOneAsync(p => p.Id == id, po);
        return res.ModifiedCount > 0;
    }
}
