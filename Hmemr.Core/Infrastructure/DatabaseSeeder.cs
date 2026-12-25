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

    public DatabaseSeeder(
        IRoleRepository roles,
        IUserRepository users,
        IDepartmentRepository departments,
        IDoctorRepository doctors,
        ISettingsRepository settings,
        IBillingServiceItemRepository serviceItems)
    {
        _roles = roles;
        _users = users;
        _departments = departments;
        _doctors = doctors;
        _settings = settings;
        _serviceItems = serviceItems;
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
    }
}
