using System.Text.Json;
using Hmemr.Core.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Hmemr.Core.Infrastructure;

/// <summary>
/// Unified EF Core DbContext supporting both MSSQL (SQL Server) and MySQL.
/// </summary>
public class HmemrSqlDbContext : DbContext
{
    public HmemrSqlDbContext(DbContextOptions<HmemrSqlDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Role> Roles => Set<Role>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Doctor> Doctors => Set<Doctor>();
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Appointment> Appointments => Set<Appointment>();
    public DbSet<ClinicalNote> ClinicalNotes => Set<ClinicalNote>();
    public DbSet<Bill> Bills => Set<Bill>();
    public DbSet<BillingServiceItem> BillingServiceItems => Set<BillingServiceItem>();
    public DbSet<PatientDeposit> PatientDeposits => Set<PatientDeposit>();
    public DbSet<LabRequisition> LabRequisitions => Set<LabRequisition>();
    public DbSet<RadiologyRequisition> RadiologyRequisitions => Set<RadiologyRequisition>();
    public DbSet<Medicine> Medicines => Set<Medicine>();
    public DbSet<PharmacyInvoice> PharmacyInvoices => Set<PharmacyInvoice>();
    public DbSet<WardBed> WardBeds => Set<WardBed>();
    public DbSet<Admission> Admissions => Set<Admission>();
    public DbSet<InventoryItem> InventoryItems => Set<InventoryItem>();
    public DbSet<PurchaseOrder> PurchaseOrders => Set<PurchaseOrder>();
    public DbSet<EmergencyCase> EmergencyCases => Set<EmergencyCase>();
    public DbSet<OtBooking> OtBookings => Set<OtBooking>();
    public DbSet<MaternityRecord> MaternityRecords => Set<MaternityRecord>();
    public DbSet<AccountingVoucher> AccountingVouchers => Set<AccountingVoucher>();
    public DbSet<PayrollRecord> PayrollRecords => Set<PayrollRecord>();
    public DbSet<DoctorIncentive> DoctorIncentives => Set<DoctorIncentive>();
    public DbSet<InsuranceClaim> InsuranceClaims => Set<InsuranceClaim>();
    public DbSet<SsuScheme> SsuSchemes => Set<SsuScheme>();
    public DbSet<VaccinationRecord> VaccinationRecords => Set<VaccinationRecord>();
    public DbSet<WardSupplyRequest> WardSupplyRequests => Set<WardSupplyRequest>();
    public DbSet<CssdLog> CssdLogs => Set<CssdLog>();
    public DbSet<FixedAsset> FixedAssets => Set<FixedAsset>();
    public DbSet<SettingsMasterItem> SettingsMasterItems => Set<SettingsMasterItem>();
    public DbSet<HospitalSettings> Settings => Set<HospitalSettings>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>()
            .Property(u => u.Permissions)
            .HasConversion(JsonConverter<List<string>>());

        modelBuilder.Entity<Role>()
            .Property(r => r.Permissions)
            .HasConversion(JsonConverter<List<string>>());

        modelBuilder.Entity<Patient>(entity =>
        {
            entity.Property(p => p.Addresses).HasConversion(JsonConverter<List<PatientAddress>>());
            entity.Property(p => p.Guarantor).HasConversion(JsonConverter<PatientGuarantor>());
            entity.Property(p => p.Insurances).HasConversion(JsonConverter<List<PatientInsurance>>());
            entity.Property(p => p.KinEmergencyContacts).HasConversion(JsonConverter<List<KinEmergencyContact>>());
        });

        modelBuilder.Entity<ClinicalNote>(entity =>
        {
            entity.Property(n => n.Vitals).HasConversion(JsonConverter<VitalSigns>());
            entity.Property(n => n.Prescriptions).HasConversion(JsonConverter<List<PrescriptionItem>>());
            entity.Property(n => n.Allergies).HasConversion(JsonConverter<List<string>>());
            entity.Property(n => n.ActiveProblems).HasConversion(JsonConverter<List<string>>());
            entity.Property(n => n.LabOrders).HasConversion(JsonConverter<List<string>>());
            entity.Property(n => n.RadiologyOrders).HasConversion(JsonConverter<List<string>>());
        });

        modelBuilder.Entity<Bill>(entity =>
        {
            entity.Property(b => b.Items).HasConversion(JsonConverter<List<BillItem>>());
            entity.Property(b => b.SubTotal).HasPrecision(18, 2);
            entity.Property(b => b.Discount).HasPrecision(18, 2);
            entity.Property(b => b.TaxAmount).HasPrecision(18, 2);
            entity.Property(b => b.TotalAmount).HasPrecision(18, 2);
            entity.Property(b => b.PaidAmount).HasPrecision(18, 2);
        });

        modelBuilder.Entity<Doctor>()
            .Property(d => d.ConsultationFee)
            .HasPrecision(18, 2);

        modelBuilder.Entity<Appointment>()
            .Property(a => a.ConsultationFee)
            .HasPrecision(18, 2);

        modelBuilder.Entity<HospitalSettings>()
            .Property(s => s.TaxRatePercent)
            .HasPrecision(5, 2);

        modelBuilder.Entity<BillingServiceItem>(e =>
        {
            e.Property(s => s.Price).HasPrecision(18, 2);
            e.Property(s => s.TaxPercent).HasPrecision(5, 2);
        });

        modelBuilder.Entity<PatientDeposit>()
            .Property(d => d.Amount)
            .HasPrecision(18, 2);

        modelBuilder.Entity<LabRequisition>()
            .Property(l => l.Results)
            .HasConversion(JsonConverter<List<LabResultItem>>());

        modelBuilder.Entity<Medicine>()
            .Property(m => m.UnitPrice)
            .HasPrecision(18, 2);

        modelBuilder.Entity<PharmacyInvoice>(e =>
        {
            e.Property(p => p.Items).HasConversion(JsonConverter<List<PharmacySaleItem>>());
            e.Property(p => p.SubTotal).HasPrecision(18, 2);
            e.Property(p => p.Discount).HasPrecision(18, 2);
            e.Property(p => p.TotalAmount).HasPrecision(18, 2);
            e.Property(p => p.PaidAmount).HasPrecision(18, 2);
        });

        modelBuilder.Entity<WardBed>()
            .Property(b => b.DailyRate)
            .HasPrecision(18, 2);

        modelBuilder.Entity<Admission>(e =>
        {
            e.Property(a => a.DailyBedRate).HasPrecision(18, 2);
            e.Property(a => a.NursingNotes).HasConversion(JsonConverter<List<NursingNoteItem>>());
            e.Property(a => a.DischargeSummary).HasConversion(JsonConverter<DischargeSummaryInfo>());
        });

        modelBuilder.Entity<InventoryItem>()
            .Property(i => i.UnitPrice)
            .HasPrecision(18, 2);

        modelBuilder.Entity<PurchaseOrder>(e =>
        {
            e.Property(p => p.Items).HasConversion(JsonConverter<List<PurchaseOrderItem>>());
            e.Property(p => p.TotalAmount).HasPrecision(18, 2);
        });

        modelBuilder.Entity<AccountingVoucher>().Property(a => a.Amount).HasPrecision(18, 2);
        modelBuilder.Entity<PayrollRecord>(e =>
        {
            e.Property(p => p.BasicSalary).HasPrecision(18, 2);
            e.Property(p => p.Allowances).HasPrecision(18, 2);
            e.Property(p => p.Deductions).HasPrecision(18, 2);
            e.Property(p => p.NetSalary).HasPrecision(18, 2);
        });
        modelBuilder.Entity<DoctorIncentive>(e =>
        {
            e.Property(d => d.TotalBilledAmount).HasPrecision(18, 2);
            e.Property(d => d.CommissionPercent).HasPrecision(5, 2);
            e.Property(d => d.IncentiveAmount).HasPrecision(18, 2);
        });
        modelBuilder.Entity<InsuranceClaim>(e =>
        {
            e.Property(c => c.ClaimedAmount).HasPrecision(18, 2);
            e.Property(c => c.ApprovedAmount).HasPrecision(18, 2);
        });
        modelBuilder.Entity<SsuScheme>().Property(s => s.DiscountPercent).HasPrecision(5, 2);
        modelBuilder.Entity<FixedAsset>().Property(f => f.PurchaseCost).HasPrecision(18, 2);
    }

    private static ValueConverter<T, string> JsonConverter<T>() where T : new()
    {
        return new ValueConverter<T, string>(
            v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
            v => string.IsNullOrWhiteSpace(v) ? new T() : (JsonSerializer.Deserialize<T>(v, (JsonSerializerOptions?)null) ?? new T())
        );
    }
}
