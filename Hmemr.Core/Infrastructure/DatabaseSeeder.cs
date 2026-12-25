using Hmemr.Core.Models;
using MongoDB.Driver;

namespace Hmemr.Core.Infrastructure;

public class DatabaseSeeder
{
    private readonly MongoDbContext _db;

    public DatabaseSeeder(MongoDbContext db)
    {
        _db = db;
    }

    public async Task SeedAsync()
    {
        // 1. Seed Roles if empty
        if (await _db.Roles.CountDocumentsAsync(_ => true) == 0)
        {
            var roles = new List<Role>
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
            };
            await _db.Roles.InsertManyAsync(roles);
        }

        // 2. Seed Default Admin User if empty
        if (await _db.Users.CountDocumentsAsync(_ => true) == 0)
        {
            var admin = new User
            {
                Username = "admin",
                Email = "admin@hmemr.local",
                FullName = "Hospital Administrator",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                Role = "Admin",
                Permissions = new() { "users.manage", "patients.manage", "doctors.manage", "appointments.manage", "clinical.manage", "billing.manage", "settings.manage" },
                Phone = "9876543210"
            };

            var doctorUser = new User
            {
                Username = "doctor",
                Email = "doctor@hmemr.local",
                FullName = "Dr. Aarav Patel",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("doctor123"),
                Role = "Doctor",
                Permissions = new() { "patients.view", "appointments.view", "clinical.manage" },
                Phone = "9876543211"
            };

            var receptionUser = new User
            {
                Username = "reception",
                Email = "reception@hmemr.local",
                FullName = "Priya Shah",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("reception123"),
                Role = "Receptionist",
                Permissions = new() { "patients.manage", "appointments.manage", "billing.manage" },
                Phone = "9876543212"
            };

            await _db.Users.InsertManyAsync(new[] { admin, doctorUser, receptionUser });
        }

        // 3. Seed Departments if empty
        if (await _db.Departments.CountDocumentsAsync(_ => true) == 0)
        {
            var departments = new List<Department>
            {
                new() { Name = "General Medicine", Code = "GEN", Description = "Primary care and internal medicine" },
                new() { Name = "Cardiology", Code = "CARD", Description = "Heart and cardiovascular care" },
                new() { Name = "Orthopedics", Code = "ORTHO", Description = "Bone, joint, and spine care" },
                new() { Name = "Pediatrics", Code = "PED", Description = "Child and infant healthcare" }
            };
            await _db.Departments.InsertManyAsync(departments);

            // Seed initial doctors linked to departments
            if (await _db.Doctors.CountDocumentsAsync(_ => true) == 0)
            {
                var doctors = new List<Doctor>
                {
                    new()
                    {
                        FullName = "Dr. Aarav Patel",
                        DepartmentId = departments[0].Id,
                        DepartmentName = departments[0].Name,
                        Specialization = "General Physician",
                        Qualification = "MBBS, MD",
                        ConsultationFee = 500,
                        Phone = "9876543211",
                        Email = "aarav.patel@hmemr.local"
                    },
                    new()
                    {
                        FullName = "Dr. Meera Desai",
                        DepartmentId = departments[1].Id,
                        DepartmentName = departments[1].Name,
                        Specialization = "Cardiologist",
                        Qualification = "MBBS, DM (Cardiology)",
                        ConsultationFee = 1000,
                        Phone = "9876543215",
                        Email = "meera.desai@hmemr.local"
                    }
                };
                await _db.Doctors.InsertManyAsync(doctors);
            }
        }

        // 4. Seed Hospital Settings if empty
        if (await _db.Settings.CountDocumentsAsync(_ => true) == 0)
        {
            await _db.Settings.InsertOneAsync(new HospitalSettings());
        }
    }
}
