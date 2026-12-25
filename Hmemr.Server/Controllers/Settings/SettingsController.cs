using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SettingsController : ControllerBase
{
    private readonly IGenericRepository<SettingsMasterItem> _masters;
    private readonly ISettingsRepository _coreSettings;

    public SettingsController(
        IGenericRepository<SettingsMasterItem> masters,
        ISettingsRepository coreSettings)
    {
        _masters = masters;
        _coreSettings = coreSettings;
    }

    [HttpGet("masters")]
    public async Task<IActionResult> GetMasters([FromQuery] string? category = null)
    {
        var all = await _masters.GetAllAsync();
        if (!string.IsNullOrWhiteSpace(category))
            all = all.Where(m => m.Category.Equals(category, StringComparison.OrdinalIgnoreCase)).ToList();
        return Ok(all);
    }

    [HttpPost("masters")]
    public async Task<IActionResult> CreateMaster([FromBody] SettingsMasterItem item)
    {
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        item.IsActive = true;
        return Ok(await _masters.CreateAsync(item));
    }

    [HttpDelete("masters/{id}")]
    public async Task<IActionResult> DeleteMaster(string id)
    {
        var existing = await _masters.GetByIdAsync(id);
        if (existing == null) return NotFound();
        existing.IsActive = false;
        existing.UpdatedAt = DateTime.UtcNow;
        await _masters.UpdateAsync(id, existing);
        return NoContent();
    }

    [HttpGet("core")]
    public async Task<IActionResult> GetCore() => Ok(await _coreSettings.GetAsync());

    [HttpPut("core")]
    public async Task<IActionResult> UpdateCore([FromBody] HospitalSettings updated) =>
        Ok(await _coreSettings.SaveAsync(updated));
}
