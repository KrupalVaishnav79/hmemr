using Hmemr.Core.Models;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace Hmemr.Core.Infrastructure;

public class MongoDbContext
{
    private readonly IMongoDatabase _database;

    public MongoDbContext(IOptions<MongoDbSettings> settings)
    {
        var client = new MongoClient(settings.Value.ConnectionString);
        _database = client.GetDatabase(settings.Value.DatabaseName);
    }

    public IMongoCollection<User> Users => _database.GetCollection<User>("Users");
    public IMongoCollection<Role> Roles => _database.GetCollection<Role>("Roles");
    public IMongoCollection<Department> Departments => _database.GetCollection<Department>("Departments");
    public IMongoCollection<Doctor> Doctors => _database.GetCollection<Doctor>("Doctors");
    public IMongoCollection<Patient> Patients => _database.GetCollection<Patient>("Patients");
    public IMongoCollection<Appointment> Appointments => _database.GetCollection<Appointment>("Appointments");
    public IMongoCollection<ClinicalNote> ClinicalNotes => _database.GetCollection<ClinicalNote>("ClinicalNotes");
    public IMongoCollection<Bill> Bills => _database.GetCollection<Bill>("Bills");
    public IMongoCollection<BillingServiceItem> BillingServiceItems => _database.GetCollection<BillingServiceItem>("BillingServiceItems");
    public IMongoCollection<PatientDeposit> PatientDeposits => _database.GetCollection<PatientDeposit>("PatientDeposits");
    public IMongoCollection<LabRequisition> LabRequisitions => _database.GetCollection<LabRequisition>("LabRequisitions");
    public IMongoCollection<RadiologyRequisition> RadiologyRequisitions => _database.GetCollection<RadiologyRequisition>("RadiologyRequisitions");
    public IMongoCollection<Medicine> Medicines => _database.GetCollection<Medicine>("Medicines");
    public IMongoCollection<PharmacyInvoice> PharmacyInvoices => _database.GetCollection<PharmacyInvoice>("PharmacyInvoices");
    public IMongoCollection<WardBed> WardBeds => _database.GetCollection<WardBed>("WardBeds");
    public IMongoCollection<Admission> Admissions => _database.GetCollection<Admission>("Admissions");
    public IMongoCollection<InventoryItem> InventoryItems => _database.GetCollection<InventoryItem>("InventoryItems");
    public IMongoCollection<PurchaseOrder> PurchaseOrders => _database.GetCollection<PurchaseOrder>("PurchaseOrders");
    public IMongoCollection<EmergencyCase> EmergencyCases => _database.GetCollection<EmergencyCase>("EmergencyCases");
    public IMongoCollection<OtBooking> OtBookings => _database.GetCollection<OtBooking>("OtBookings");
    public IMongoCollection<MaternityRecord> MaternityRecords => _database.GetCollection<MaternityRecord>("MaternityRecords");
    public IMongoCollection<AccountingVoucher> AccountingVouchers => _database.GetCollection<AccountingVoucher>("AccountingVouchers");
    public IMongoCollection<PayrollRecord> PayrollRecords => _database.GetCollection<PayrollRecord>("PayrollRecords");
    public IMongoCollection<DoctorIncentive> DoctorIncentives => _database.GetCollection<DoctorIncentive>("DoctorIncentives");
    public IMongoCollection<InsuranceClaim> InsuranceClaims => _database.GetCollection<InsuranceClaim>("InsuranceClaims");
    public IMongoCollection<SsuScheme> SsuSchemes => _database.GetCollection<SsuScheme>("SsuSchemes");
    public IMongoCollection<VaccinationRecord> VaccinationRecords => _database.GetCollection<VaccinationRecord>("VaccinationRecords");
    public IMongoCollection<WardSupplyRequest> WardSupplyRequests => _database.GetCollection<WardSupplyRequest>("WardSupplyRequests");
    public IMongoCollection<CssdLog> CssdLogs => _database.GetCollection<CssdLog>("CssdLogs");
    public IMongoCollection<FixedAsset> FixedAssets => _database.GetCollection<FixedAsset>("FixedAssets");
    public IMongoCollection<SettingsMasterItem> SettingsMasterItems => _database.GetCollection<SettingsMasterItem>("SettingsMasterItems");
    public IMongoCollection<HospitalSettings> Settings => _database.GetCollection<HospitalSettings>("HospitalSettings");
}
