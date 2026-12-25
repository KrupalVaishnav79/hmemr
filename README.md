# HMEMR - Hospital Management & EMR (Phase 1)

Clean, modular Hospital Management & Electronic Medical Records (EMR) system built with **ASP.NET Core (.NET 10)**, **ReactJS (Vite)**, and **MongoDB**, structured cleanly after `emonney/QuickApp` and inspired by `opensource-emr/hospital-management-emr`.

## Project Structure
- `Hmemr.Core/` — Domain Models, MongoDB Context, Database Seeder, and Business Services
- `Hmemr.Server/` — ASP.NET Core Web API, JWT Authentication, ViewModels, and Controllers
- `hmemr.client/` — ReactJS + Vite + React Router frontend
- `Dockerfile` — Ready for Render / Docker deployment

## Phase 1 Modules
1. **Auth & RBAC:** JWT login, role-based access (`Admin`, `Doctor`, `Receptionist`, `BillingStaff`), Users & Roles management
2. **Dashboard & Hospital Settings:** Live KPI summary, hospital profile & tax/currency settings
3. **Doctors & Departments:** Department directory, doctor profiles & OPD fees
4. **Patient Registration:** UHID (`PAT-YYYY-XXXX`) auto-generation, patient directory & search
5. **Appointments & OPD Queue:** Appointment booking with auto-generated daily doctor token numbers & status tracking
6. **Clinical / EMR Workbench:** Vitals, chief complaints, diagnosis, and multi-medicine prescriptions
7. **OPD Billing:** Invoice generation (`INV-YYYY-XXXX`), line items, discount/tax calculation, and payment collection

## Quick Start

### 1. Backend (`Hmemr.Server`)
Update `MongoDb:ConnectionString` in `Hmemr.Server/appsettings.json` (or set `MongoDb__ConnectionString` environment variable), then run:
```bash
dotnet run --project Hmemr.Server
```

### 2. Frontend (`hmemr.client`)
```bash
cd hmemr.client
npm install
npm run dev
```

### Default Seeded Demo Accounts
- **Admin:** `admin` / `admin123`
- **Doctor:** `doctor` / `doctor123`
- **Receptionist:** `reception` / `reception123`
