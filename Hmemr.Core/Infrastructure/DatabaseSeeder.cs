using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Infrastructure;

public class DatabaseSeeder
{
    private readonly IRoleRepository _roles;
    private readonly IUserRepository _users;
    private readonly IDepartmentRepository _departments;
    private readonly IDoctorRepository _doctors;
    private readonly ISettingsRepository _settings;
    private readonly IBillingServiceItemRepository _serviceItems;
    private readonly IMedicineRepository _medicines;
    private readonly IWardBedRepository _beds;
    private readonly IInventoryItemRepository _inventory;
    private readonly IGenericRepository<SettingsMasterItem> _settingsMasters;

    public DatabaseSeeder(
        IRoleRepository roles,
        IUserRepository users,
        IDepartmentRepository departments,
        IDoctorRepository doctors,
        ISettingsRepository settings,
        IBillingServiceItemRepository serviceItems,
        IMedicineRepository medicines,
        IWardBedRepository beds,
        IInventoryItemRepository inventory,
        IGenericRepository<SettingsMasterItem> settingsMasters)
    {
        _roles = roles;
        _users = users;
        _departments = departments;
        _doctors = doctors;
        _settings = settings;
        _serviceItems = serviceItems;
        _medicines = medicines;
        _beds = beds;
        _inventory = inventory;
        _settingsMasters = settingsMasters;
    }

    public async Task SeedAsync()
    {
        if (await _roles.CountAsync() == 0)
        {
            await _roles.CreateManyAsync(new List<Role>
            {
                new()
                {
                    Name = "Admin",
                    Description = "Full access to all hospital modules and settings",
                    Permissions = new() { "users.manage", "patients.manage", "doctors.manage", "appointments.manage", "clinical.manage", "billing.manage", "settings.manage" }
                },
                new()
                {
                    Name = "Doctor",
                    Description = "Access to OPD appointments, patient history, and clinical notes",
                    Permissions = new() { "patients.view", "appointments.view", "clinical.manage" }
                },
                new()
                {
                    Name = "Receptionist",
                    Description = "Patient registration, appointment booking, and OPD billing",
                    Permissions = new() { "patients.manage", "appointments.manage", "billing.manage" }
                },
                new()
                {
                    Name = "BillingStaff",
                    Description = "Manage invoices and payments",
                    Permissions = new() { "patients.view", "billing.manage" }
                }
            });
        }

        if (await _users.CountAsync() == 0)
        {
            await _users.CreateAsync(new User
            {
                Username = "admin",
                Email = "admin@hmemr.local",
                FullName = "Hospital Administrator",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                Role = "Admin",
                Permissions = new() { "users.manage", "patients.manage", "doctors.manage", "appointments.manage", "clinical.manage", "billing.manage", "settings.manage" },
                Phone = "9876543210"
            });

            await _users.CreateAsync(new User
            {
                Username = "doctor",
                Email = "doctor@hmemr.local",
                FullName = "Dr. Aarav Patel",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("doctor123"),
                Role = "Doctor",
                Permissions = new() { "patients.view", "appointments.view", "clinical.manage" },
                Phone = "9876543211"
            });

            await _users.CreateAsync(new User
            {
                Username = "reception",
                Email = "reception@hmemr.local",
                FullName = "Priya Shah",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("reception123"),
                Role = "Receptionist",
                Permissions = new() { "patients.manage", "appointments.manage", "billing.manage" },
                Phone = "9876543212"
            });
        }

        if ((await _departments.GetAllAsync()).Count == 0)
        {
            var gen = await _departments.CreateAsync(new Department { Name = "General Medicine", Code = "GEN", Description = "Primary care and internal medicine" });
            var card = await _departments.CreateAsync(new Department { Name = "Cardiology", Code = "CARD", Description = "Heart and cardiovascular care" });
            await _departments.CreateAsync(new Department { Name = "Orthopedics", Code = "ORTHO", Description = "Bone, joint, and spine care" });
            await _departments.CreateAsync(new Department { Name = "Pediatrics", Code = "PED", Description = "Child and infant healthcare" });

            if (await _doctors.CountAsync() == 0)
            {
                await _doctors.CreateAsync(new Doctor
                {
                    FullName = "Dr. Aarav Patel",
                    DepartmentId = gen.Id,
                    DepartmentName = gen.Name,
                    Specialization = "General Physician",
                    Qualification = "MBBS, MD",
                    ConsultationFee = 500,
                    Phone = "9876543211",
                    Email = "aarav.patel@hmemr.local"
                });

                await _doctors.CreateAsync(new Doctor
                {
                    FullName = "Dr. Meera Desai",
                    DepartmentId = card.Id,
                    DepartmentName = card.Name,
                    Specialization = "Cardiologist",
                    Qualification = "MBBS, DM (Cardiology)",
                    ConsultationFee = 1000,
                    Phone = "9876543215",
                    Email = "meera.desai@hmemr.local"
                });
            }
        }

        var currentSettings = await _settings.GetAsync();
        if (string.IsNullOrWhiteSpace(currentSettings.Id))
        {
            await _settings.SaveAsync(new HospitalSettings());
        }

        if (await _serviceItems.CountAsync() == 0)
        {
            await _serviceItems.CreateManyAsync(new List<BillingServiceItem>
            {
                new() { ServiceCode = "SRV-001", ServiceName = "OPD Consultation", Category = "Consultation", Price = 500 },
                new() { ServiceCode = "SRV-002", ServiceName = "Complete Blood Count (CBC)", Category = "Lab", Price = 350 },
                new() { ServiceCode = "SRV-003", ServiceName = "Lipid Profile", Category = "Lab", Price = 800 },
                new() { ServiceCode = "SRV-004", ServiceName = "X-Ray Chest PA", Category = "Radiology", Price = 450 },
                new() { ServiceCode = "SRV-005", ServiceName = "ECG (12-Lead)", Category = "Procedure", Price = 300 },
                new() { ServiceCode = "SRV-006", ServiceName = "Wound Dressing / Minor Procedure", Category = "Procedure", Price = 250 },
                new() { ServiceCode = "SRV-007", ServiceName = "General Ward Bed Charge (Per Day)", Category = "BedCharge", Price = 1200 }
            });
        }

        if (await _medicines.CountAsync() == 0)
        {
            await _medicines.CreateManyAsync(new List<Medicine>
            {
                new() { MedicineCode = "MED-001", MedicineName = "Paracetamol 500mg", GenericName = "Acetaminophen", Category = "Tablet", BatchNumber = "PCM-26A", StockQuantity = 250, UnitPrice = 2.50m, ExpiryDate = DateTime.UtcNow.AddMonths(18) },
                new() { MedicineCode = "MED-002", MedicineName = "Amoxicillin 500mg", GenericName = "Amoxicillin", Category = "Capsule", BatchNumber = "AMX-26B", StockQuantity = 150, UnitPrice = 8.00m, ExpiryDate = DateTime.UtcNow.AddMonths(14) },
                new() { MedicineCode = "MED-003", MedicineName = "Pantoprazole 40mg", GenericName = "Pantoprazole", Category = "Tablet", BatchNumber = "PAN-26C", StockQuantity = 200, UnitPrice = 6.00m, ExpiryDate = DateTime.UtcNow.AddMonths(20) },
                new() { MedicineCode = "MED-004", MedicineName = "Azithromycin 500mg", GenericName = "Azithromycin", Category = "Tablet", BatchNumber = "AZM-26D", StockQuantity = 100, UnitPrice = 22.00m, ExpiryDate = DateTime.UtcNow.AddMonths(12) },
                new() { MedicineCode = "MED-005", MedicineName = "Cetirizine 10mg", GenericName = "Cetirizine", Category = "Tablet", BatchNumber = "CTZ-26E", StockQuantity = 300, UnitPrice = 3.00m, ExpiryDate = DateTime.UtcNow.AddMonths(24) }
            });
        }

        if (await _beds.CountAsync() == 0)
        {
            await _beds.CreateManyAsync(new List<WardBed>
            {
                new() { WardName = "General Ward", BedCode = "GEN-01", DailyRate = 1200 },
                new() { WardName = "General Ward", BedCode = "GEN-02", DailyRate = 1200 },
                new() { WardName = "Semi-Private", BedCode = "SEMI-01", DailyRate = 2500 },
                new() { WardName = "Private Room", BedCode = "PVT-01", DailyRate = 4500 },
                new() { WardName = "ICU", BedCode = "ICU-01", DailyRate = 7500 },
                new() { WardName = "ICU", BedCode = "ICU-02", DailyRate = 7500 }
            });
        }

        if (await _inventory.CountAsync() == 0)
        {
            await _inventory.CreateManyAsync(new List<InventoryItem>
            {
                new() { ItemCode = "ITM-001", ItemName = "Surgical Gloves (Latex)", Category = "Surgical", Unit = "Box", StockQuantity = 50, ReorderLevel = 10, UnitPrice = 350 },
                new() { ItemCode = "ITM-002", ItemName = "Disposable Syringes 5ml", Category = "Consumable", Unit = "Box", StockQuantity = 80, ReorderLevel = 15, UnitPrice = 240 },
                new() { ItemCode = "ITM-003", ItemName = "N95 Face Masks", Category = "Consumable", Unit = "Pack", StockQuantity = 40, ReorderLevel = 10, UnitPrice = 450 },
                new() { ItemCode = "ITM-004", ItemName = "IV Cannula 20G", Category = "Surgical", Unit = "Box", StockQuantity = 30, ReorderLevel = 8, UnitPrice = 600 }
            });
        }

        if (await _settingsMasters.CountAsync() == 0)
        {
            var defaults = new List<SettingsMasterItem>
            {
                new() { Category = "PaymentMode", Code = "CASH", Name = "Cash", SubValue = "Default", ExtraInfo = "Counter Cash" },
                new() { Category = "PaymentMode", Code = "UPI", Name = "UPI / QR", SubValue = "Digital", ExtraInfo = "GPay / PhonePe / Paytm" },
                new() { Category = "PaymentMode", Code = "CARD", Name = "Debit / Credit Card", SubValue = "POS", ExtraInfo = "Card Terminal" },
                new() { Category = "PriceCategory", Code = "NORM", Name = "Normal", SubValue = "0% Discount", ExtraInfo = "Standard OPD/IPD Rates" },
                new() { Category = "PriceCategory", Code = "INS", Name = "Insurance", SubValue = "Cashless", ExtraInfo = "TPA / Insurance Billing" },
                new() { Category = "PriceCategory", Code = "STAFF", Name = "Hospital Staff", SubValue = "25% Discount", ExtraInfo = "Employee Benefit" },
                new() { Category = "Bank", Code = "HDFC", Name = "HDFC Bank", SubValue = "HDFC0001234", ExtraInfo = "Main Hospital Account" },
                new() { Category = "Geolocation", Code = "IN-GJ", Name = "Ahmedabad", SubValue = "Gujarat, India", ExtraInfo = "380001" },
                new() { Category = "ClinicalReaction", Code = "ALG-PEN", Name = "Penicillin Allergy", SubValue = "Drug Allergy", ExtraInfo = "Severe Rash / Anaphylaxis" },
                new() { Category = "Printer", Code = "OPD-PRN", Name = "OPD Thermal Printer", SubValue = "80mm", ExtraInfo = "Reception Desk 1" },
                new() { Category = "DynamicTemplate", Code = "RX-STD", Name = "Standard OPD Prescription", SubValue = "Clinical", ExtraInfo = "Header + Vitals + Rx" }
            };
            foreach (var item in defaults) await _settingsMasters.CreateAsync(item);
        }
    }
}
