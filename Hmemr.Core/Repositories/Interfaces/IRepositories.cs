using Hmemr.Core.Models;

namespace Hmemr.Core.Repositories.Interfaces;

public interface IPatientRepository
{
    Task<List<Patient>> GetAllAsync(string? search = null);
    Task<Patient?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<Patient> CreateAsync(Patient patient);
    Task<bool> UpdateAsync(string id, Patient patient);
    Task<bool> DeleteAsync(string id);
}

public interface IDoctorRepository
{
    Task<List<Doctor>> GetAllAsync();
    Task<Doctor?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<Doctor> CreateAsync(Doctor doctor);
    Task<bool> UpdateAsync(string id, Doctor doctor);
    Task<bool> DeleteAsync(string id);
}

public interface IDepartmentRepository
{
    Task<List<Department>> GetAllAsync();
    Task<Department?> GetByIdAsync(string id);
    Task<Department> CreateAsync(Department department);
}

public interface IAppointmentRepository
{
    Task<List<Appointment>> GetAllAsync(DateTime? date = null, string? doctorId = null, string? status = null);
    Task<List<Appointment>> GetRecentAsync(int limit = 5);
    Task<long> CountAsync();
    Task<long> CountByDoctorDateAsync(string doctorId, DateTime date);
    Task<long> CountByDateAsync(DateTime date);
    Task<Appointment> CreateAsync(Appointment appointment);
    Task<bool> UpdateStatusAsync(string id, string status);
}

public interface IClinicalNoteRepository
{
    Task<List<ClinicalNote>> GetRecentAsync(int limit = 30);
    Task<List<ClinicalNote>> GetByPatientAsync(string patientId);
    Task<ClinicalNote> CreateAsync(ClinicalNote note);
}

public interface IBillRepository
{
    Task<List<Bill>> GetAllAsync();
    Task<Bill?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<Bill> CreateAsync(Bill bill);
    Task<bool> RecordPaymentAsync(string id, decimal newPaidAmount, string paymentMode, string paymentStatus);
}

public interface IUserRepository
{
    Task<User?> GetByUsernameAsync(string username);
    Task<List<User>> GetAllAsync();
    Task<long> CountAsync();
    Task<User> CreateAsync(User user);
    Task<bool> DeleteAsync(string id);
}

public interface IRoleRepository
{
    Task<List<Role>> GetAllAsync();
    Task<Role?> GetByNameAsync(string name);
    Task<long> CountAsync();
    Task CreateManyAsync(IEnumerable<Role> roles);
}

public interface ISettingsRepository
{
    Task<HospitalSettings> GetAsync();
    Task<HospitalSettings> SaveAsync(HospitalSettings settings);
}

public interface IBillingServiceItemRepository
{
    Task<List<BillingServiceItem>> GetAllAsync();
    Task<long> CountAsync();
    Task<BillingServiceItem> CreateAsync(BillingServiceItem item);
    Task CreateManyAsync(IEnumerable<BillingServiceItem> items);
}

public interface IPatientDepositRepository
{
    Task<List<PatientDeposit>> GetAllAsync(string? patientId = null);
    Task<long> CountAsync();
    Task<PatientDeposit> CreateAsync(PatientDeposit deposit);
}

public interface ILabRepository
{
    Task<List<LabRequisition>> GetAllAsync(string? status = null);
    Task<LabRequisition?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<LabRequisition> CreateAsync(LabRequisition req);
    Task<bool> UpdateAsync(string id, LabRequisition req);
}

public interface IRadiologyRepository
{
    Task<List<RadiologyRequisition>> GetAllAsync(string? status = null);
    Task<RadiologyRequisition?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<RadiologyRequisition> CreateAsync(RadiologyRequisition req);
    Task<bool> UpdateAsync(string id, RadiologyRequisition req);
}

public interface IMedicineRepository
{
    Task<List<Medicine>> GetAllAsync();
    Task<Medicine?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<Medicine> CreateAsync(Medicine medicine);
    Task CreateManyAsync(IEnumerable<Medicine> medicines);
    Task<bool> UpdateAsync(string id, Medicine medicine);
}

public interface IPharmacyInvoiceRepository
{
    Task<List<PharmacyInvoice>> GetAllAsync();
    Task<long> CountAsync();
    Task<PharmacyInvoice> CreateAsync(PharmacyInvoice invoice);
}

public interface IWardBedRepository
{
    Task<List<WardBed>> GetAllAsync();
    Task<WardBed?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<WardBed> CreateAsync(WardBed bed);
    Task CreateManyAsync(IEnumerable<WardBed> beds);
    Task<bool> UpdateAsync(string id, WardBed bed);
}

public interface IAdmissionRepository
{
    Task<List<Admission>> GetAllAsync(string? status = null);
    Task<Admission?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<Admission> CreateAsync(Admission admission);
    Task<bool> UpdateAsync(string id, Admission admission);
}

public interface IInventoryItemRepository
{
    Task<List<InventoryItem>> GetAllAsync();
    Task<InventoryItem?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<InventoryItem> CreateAsync(InventoryItem item);
    Task CreateManyAsync(IEnumerable<InventoryItem> items);
    Task<bool> UpdateAsync(string id, InventoryItem item);
}

public interface IPurchaseOrderRepository
{
    Task<List<PurchaseOrder>> GetAllAsync();
    Task<PurchaseOrder?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<PurchaseOrder> CreateAsync(PurchaseOrder po);
    Task<bool> UpdateAsync(string id, PurchaseOrder po);
}
