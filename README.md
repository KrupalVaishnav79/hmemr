# HMEMR - Hospital Management & EMR (Phase 1)

Clean, modular Hospital Management & Electronic Medical Records (EMR) system built with **ASP.NET Core (.NET 10)**, **ReactJS (Vite)**, and **Multi-Database Support (MongoDB, MySQL, MSSQL)**, organized after `opensource-emr/hospital-management-emr` (DanpheEMR) and `emonney/QuickApp`.

## Folder Structure (DanpheEMR Style)
- `Hmemr.Core/` — Models, `Repositories/Interfaces`, `Repositories/Mongo`, `Repositories/Sql` (EF Core for MySQL & MSSQL), `Infrastructure`, and `Services`
- `Hmemr.Server/Controllers/` — Module folders: `Account`, `Appointments`, `Billing`, `Clinical`, `Dashboard`, `Doctors`, `Patients`, `Security`
- `hmemr.client/src/app/` — Module folders: `account`, `appointments`, `billing`, `clinical`, `dashboards`, `doctors`, `patients`, `security`, `settings-new`, `shared`
- `Dockerfile` — Builds both ReactJS frontend and ASP.NET Core backend into one single image for Render

## Switching Database (MongoDB / MySQL / MSSQL)
In `Hmemr.Server/appsettings.json` (or environment variables), set `DatabaseSettings:Provider`:
- **`MongoDB`** (Default) — uses `DatabaseSettings:MongoDbConnectionString` & `MongoDbDatabaseName`
- **`MySQL`** — uses `DatabaseSettings:MySqlConnectionString` (auto-creates tables via EF Core `EnsureCreated`)
- **`MSSQL`** — uses `DatabaseSettings:MsSqlConnectionString` (auto-creates tables via EF Core `EnsureCreated`)

## Default Seeded Demo Accounts
- **Admin:** `admin` / `admin123`
- **Doctor:** `doctor` / `doctor123`
- **Receptionist:** `reception` / `reception123`
