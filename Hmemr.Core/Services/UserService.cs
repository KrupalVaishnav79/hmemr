using Hmemr.Core.Infrastructure;
using Hmemr.Core.Models;
using MongoDB.Driver;

namespace Hmemr.Core.Services;

public class UserService
{
    private readonly MongoDbContext _db;

    public UserService(MongoDbContext db)
    {
        _db = db;
    }

    public async Task<User?> ValidateCredentialsAsync(string username, string password)
    {
        var user = await _db.Users.Find(u => u.Username == username && u.IsActive).FirstOrDefaultAsync();
        if (user == null) return null;
        return BCrypt.Net.BCrypt.Verify(password, user.PasswordHash) ? user : null;
    }

    public async Task<List<User>> GetAllUsersAsync() =>
        await _db.Users.Find(u => u.IsActive).SortBy(u => u.FullName).ToListAsync();

    public async Task<User> CreateUserAsync(User user, string plainPassword)
    {
        var role = await _db.Roles.Find(r => r.Name == user.Role).FirstOrDefaultAsync();
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(plainPassword);
        user.Permissions = role?.Permissions ?? new List<string>();
        user.CreatedAt = DateTime.UtcNow;
        user.UpdatedAt = DateTime.UtcNow;
        user.IsActive = true;

        await _db.Users.InsertOneAsync(user);
        return user;
    }

    public async Task<bool> DeleteUserAsync(string id)
    {
        var update = Builders<User>.Update.Set(u => u.IsActive, false).Set(u => u.UpdatedAt, DateTime.UtcNow);
        var result = await _db.Users.UpdateOneAsync(u => u.Id == id, update);
        return result.ModifiedCount > 0;
    }

    public async Task<List<Role>> GetRolesAsync() =>
        await _db.Roles.Find(r => r.IsActive).ToListAsync();
}
