using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace Hmemr.Core.Repositories.Sql;

public class SqlGenericRepository<T> : IGenericRepository<T> where T : BaseEntity
{
    private readonly HmemrSqlDbContext _db;

    public SqlGenericRepository(HmemrSqlDbContext db) => _db = db;

    public Task<List<T>> GetAllAsync() =>
        _db.Set<T>().Where(x => x.IsActive).OrderByDescending(x => x.CreatedAt).ToListAsync();

    public Task<T?> GetByIdAsync(string id) =>
        _db.Set<T>().FirstOrDefaultAsync(x => x.Id == id && x.IsActive);

    public Task<long> CountAsync() => _db.Set<T>().LongCountAsync();

    public async Task<T> CreateAsync(T entity)
    {
        if (string.IsNullOrWhiteSpace(entity.Id)) entity.Id = ObjectId.GenerateNewId().ToString();
        _db.Set<T>().Add(entity);
        await _db.SaveChangesAsync();
        return entity;
    }

    public async Task<bool> UpdateAsync(string id, T entity)
    {
        var existing = await _db.Set<T>().AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
        if (existing == null) return false;
        entity.Id = id;
        _db.Set<T>().Update(entity);
        return await _db.SaveChangesAsync() > 0;
    }
}
