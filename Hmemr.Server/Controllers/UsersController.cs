using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Hmemr.Server.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UsersController : ControllerBase
{
    private readonly UserService _service;

    public UsersController(UserService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var users = await _service.GetAllUsersAsync();
        return Ok(users.Select(u => new UserDto
        {
            Id = u.Id,
            Username = u.Username,
            Email = u.Email,
            FullName = u.FullName,
            Role = u.Role,
            Permissions = u.Permissions,
            Phone = u.Phone
        }));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateUserRequest req)
    {
        var user = new User
        {
            Username = req.Username,
            Email = req.Email,
            FullName = req.FullName,
            Role = req.Role,
            Phone = req.Phone
        };
        var created = await _service.CreateUserAsync(user, req.Password);
        return Ok(new UserDto
        {
            Id = created.Id,
            Username = created.Username,
            Email = created.Email,
            FullName = created.FullName,
            Role = created.Role,
            Permissions = created.Permissions,
            Phone = created.Phone
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        var ok = await _service.DeleteUserAsync(id);
        return ok ? NoContent() : NotFound();
    }

    [HttpGet("roles")]
    public async Task<IActionResult> GetRoles() => Ok(await _service.GetRolesAsync());
}
