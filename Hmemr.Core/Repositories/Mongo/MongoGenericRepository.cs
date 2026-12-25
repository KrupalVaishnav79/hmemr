using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using MongoDB.Driver;

namespace Hmemr.Core.Repositories.Mongo;

public class MongoGenericRepository<T> : IGenericRepository<T> where T : BaseEntity
{
    private readonly IMongoCollection<T> _collection;

    public MongoGenericRepository(MongoDbContext db)
    {
        var name = typeof(T).Name switch
        {
            nameof(EmergencyCase) => "EmergencyCases",
            nameof(OtBooking) => "OtBookings",
            nameof(MaternityRecord) => "MaternityRecords",
            nameof(AccountingVoucher) => "AccountingVouchers",
            nameof(PayrollRecord) => "PayrollRecords",
            nameof(DoctorIncentive) => "DoctorIncentives",
            nameof(InsuranceClaim) => "InsuranceClaims",
            nameof(SsuScheme) => "SsuSchemes",
            nameof(VaccinationRecord) => "VaccinationRecords",
            nameof(WardSupplyRequest) => "WardSupplyRequests",
            nameof(CssdLog) => "CssdLogs",
            nameof(FixedAsset) => "FixedAssets",
            nameof(SettingsMasterItem) => "SettingsMasterItems",
            _ => typeof(T).Name + "s"
        };

        var field = typeof(MongoDbContext).GetProperty(name);
        _collection = (IMongoCollection<T>)field!.GetValue(db)!;
    }

    public async Task<List<T>> GetAllAsync() =>
        await _collection.Find(x => x.IsActive).SortByDescending(x => x.CreatedAt).ToListAsync();

    public async Task<T?> GetByIdAsync(string id) =>
        await _collection.Find(x => x.Id == id && x.IsActive).FirstOrDefaultAsync();

    public async Task<long> CountAsync() =>
        await _collection.CountDocumentsAsync(_ => true);

    public async Task<T> CreateAsync(T entity)
    {
        await _collection.InsertOneAsync(entity);
        return entity;
    }

    public async Task<bool> UpdateAsync(string id, T entity)
    {
        entity.Id = id;
        var res = await _collection.ReplaceOneAsync(x => x.Id == id, entity);
        return res.ModifiedCount > 0;
    }
}
