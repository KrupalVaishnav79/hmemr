using System.Text;
using Hmemr.Core.Infrastructure;
using Hmemr.Core.Repositories.Interfaces;
using Hmemr.Core.Repositories.Mongo;
using Hmemr.Core.Repositories.Sql;
using Hmemr.Core.Services;
using Hmemr.Server.Configuration;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// 1. Bind Configuration (Supports MongoDB, MySQL, and MSSQL)
var dbSettings = builder.Configuration.GetSection("DatabaseSettings").Get<DatabaseSettings>() ?? new DatabaseSettings();
builder.Services.Configure<DatabaseSettings>(builder.Configuration.GetSection("DatabaseSettings"));
builder.Services.Configure<MongoDbSettings>(opts =>
{
    opts.ConnectionString = builder.Configuration["MongoDb:ConnectionString"] ?? dbSettings.MongoDbConnectionString;
    opts.DatabaseName = builder.Configuration["MongoDb:DatabaseName"] ?? dbSettings.MongoDbDatabaseName;
});
builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("Jwt"));

// 2. Register Database Provider (Default: MongoDB | Switchable to MySQL or MSSQL)
var provider = dbSettings.Provider?.Trim() ?? "MongoDB";
if (provider.Equals("MSSQL", StringComparison.OrdinalIgnoreCase))
{
    builder.Services.AddDbContext<HmemrSqlDbContext>(opt =>
        opt.UseSqlServer(dbSettings.MsSqlConnectionString));
    RegisterSqlRepositories(builder.Services);
}
else if (provider.Equals("MySQL", StringComparison.OrdinalIgnoreCase))
{
    builder.Services.AddDbContext<HmemrSqlDbContext>(opt =>
        opt.UseMySQL(dbSettings.MySqlConnectionString));
    RegisterSqlRepositories(builder.Services);
}
else
{
    builder.Services.AddSingleton<MongoDbContext>();
    builder.Services.AddScoped<IPatientRepository, MongoPatientRepository>();
    builder.Services.AddScoped<IDoctorRepository, MongoDoctorRepository>();
    builder.Services.AddScoped<IDepartmentRepository, MongoDepartmentRepository>();
    builder.Services.AddScoped<IAppointmentRepository, MongoAppointmentRepository>();
    builder.Services.AddScoped<IClinicalNoteRepository, MongoClinicalNoteRepository>();
    builder.Services.AddScoped<IBillRepository, MongoBillRepository>();
    builder.Services.AddScoped<IBillingServiceItemRepository, MongoBillingServiceItemRepository>();
    builder.Services.AddScoped<IPatientDepositRepository, MongoPatientDepositRepository>();
    builder.Services.AddScoped<ILabRepository, MongoLabRepository>();
    builder.Services.AddScoped<IRadiologyRepository, MongoRadiologyRepository>();
    builder.Services.AddScoped<IMedicineRepository, MongoMedicineRepository>();
    builder.Services.AddScoped<IPharmacyInvoiceRepository, MongoPharmacyInvoiceRepository>();
    builder.Services.AddScoped<IWardBedRepository, MongoWardBedRepository>();
    builder.Services.AddScoped<IAdmissionRepository, MongoAdmissionRepository>();
    builder.Services.AddScoped<IInventoryItemRepository, MongoInventoryItemRepository>();
    builder.Services.AddScoped<IPurchaseOrderRepository, MongoPurchaseOrderRepository>();
    builder.Services.AddScoped<IUserRepository, MongoUserRepository>();
    builder.Services.AddScoped<IRoleRepository, MongoRoleRepository>();
    builder.Services.AddScoped<ISettingsRepository, MongoSettingsRepository>();
    builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(MongoGenericRepository<>));
}

// 3. Register Business Services & Seeder
builder.Services.AddScoped<DatabaseSeeder>();
builder.Services.AddScoped<UserService>();
builder.Services.AddScoped<PatientService>();
builder.Services.AddScoped<DoctorService>();
builder.Services.AddScoped<AppointmentService>();
builder.Services.AddScoped<ClinicalNoteService>();
builder.Services.AddScoped<BillingService>();
builder.Services.AddScoped<DiagnosticsService>();
builder.Services.AddScoped<PharmacyService>();
builder.Services.AddScoped<AdtService>();
builder.Services.AddScoped<InventoryService>();

// 4. Configure JWT Authentication
var jwtSettings = builder.Configuration.GetSection("Jwt").Get<JwtSettings>() ?? new JwtSettings();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Secret))
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

// 5. Ensure SQL schema exists (when using MySQL/MSSQL) & seed initial data
using (var scope = app.Services.CreateScope())
{
    try
    {
        if (provider.Equals("MSSQL", StringComparison.OrdinalIgnoreCase) ||
            provider.Equals("MySQL", StringComparison.OrdinalIgnoreCase))
        {
            var sqlDb = scope.ServiceProvider.GetRequiredService<HmemrSqlDbContext>();
            await sqlDb.Database.EnsureCreatedAsync();
        }

        var seeder = scope.ServiceProvider.GetRequiredService<DatabaseSeeder>();
        await seeder.SeedAsync();
    }
    catch (Exception ex)
    {
        app.Logger.LogWarning(ex, "Database initialization/seeding skipped or failed. Check {Provider} connection.", provider);
    }
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowFrontend");
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "HMEMR API", database = provider }));
app.MapControllers();
app.MapFallbackToFile("index.html");

app.Run();

static void RegisterSqlRepositories(IServiceCollection services)
{
    services.AddScoped<IPatientRepository, SqlPatientRepository>();
    services.AddScoped<IDoctorRepository, SqlDoctorRepository>();
    services.AddScoped<IDepartmentRepository, SqlDepartmentRepository>();
    services.AddScoped<IAppointmentRepository, SqlAppointmentRepository>();
    services.AddScoped<IClinicalNoteRepository, SqlClinicalNoteRepository>();
    services.AddScoped<IBillRepository, SqlBillRepository>();
    services.AddScoped<IBillingServiceItemRepository, SqlBillingServiceItemRepository>();
    services.AddScoped<IPatientDepositRepository, SqlPatientDepositRepository>();
    services.AddScoped<ILabRepository, SqlLabRepository>();
    services.AddScoped<IRadiologyRepository, SqlRadiologyRepository>();
    services.AddScoped<IMedicineRepository, SqlMedicineRepository>();
    services.AddScoped<IPharmacyInvoiceRepository, SqlPharmacyInvoiceRepository>();
    services.AddScoped<IWardBedRepository, SqlWardBedRepository>();
    services.AddScoped<IAdmissionRepository, SqlAdmissionRepository>();
    services.AddScoped<IInventoryItemRepository, SqlInventoryItemRepository>();
    services.AddScoped<IPurchaseOrderRepository, SqlPurchaseOrderRepository>();
    services.AddScoped<IUserRepository, SqlUserRepository>();
    services.AddScoped<IRoleRepository, SqlRoleRepository>();
    services.AddScoped<ISettingsRepository, SqlSettingsRepository>();
    services.AddScoped(typeof(IGenericRepository<>), typeof(SqlGenericRepository<>));
}
