using Hmemr.Core.Models;

namespace Hmemr.Core.Repositories.Interfaces;

public interface IGenericRepository<T> where T : BaseEntity
{
    Task<List<T>> GetAllAsync();
    Task<T?> GetByIdAsync(string id);
    Task<long> CountAsync();
    Task<T> CreateAsync(T entity);
    Task<bool> UpdateAsync(string id, T entity);
}
