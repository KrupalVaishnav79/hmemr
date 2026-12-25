using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class UserService
{
    private readonly IUserRepository _users;
    private readonly IRoleRepository _roles;

    public UserService(IUserRepository users, IRoleRepository roles)
    {
        _users = users;
        _roles = roles;
    }

    public async Task<User?> ValidateCredentialsAsync(string username, string password)
    {
        var user = await _users.GetByUsernameAsync(username);
        if (user == null) return null;
        return BCrypt.Net.BCrypt.Verify(password, user.PasswordHash) ? user : null;
    }

    public Task<List<User>> GetAllUsersAsync() => _users.GetAllAsync();

    public async Task<User> CreateUserAsync(User user, string plainPassword)
    {
        var role = await _roles.GetByNameAsync(user.Role);
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(plainPassword);
        user.Permissions = role?.Permissions ?? new List<string>();
        user.CreatedAt = DateTime.UtcNow;
        user.UpdatedAt = DateTime.UtcNow;
        user.IsActive = true;
        return await _users.CreateAsync(user);
    }

    public Task<bool> DeleteUserAsync(string id) => _users.DeleteAsync(id);
    public Task<List<Role>> GetRolesAsync() => _roles.GetAllAsync();
}
