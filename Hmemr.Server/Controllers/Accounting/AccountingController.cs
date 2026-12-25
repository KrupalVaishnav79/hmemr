using System.Security.Claims;
using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AccountingController : ControllerBase
{
    private readonly IGenericRepository<AccountingVoucher> _repo;

    public AccountingController(IGenericRepository<AccountingVoucher> repo) => _repo = repo;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var list = await _repo.GetAllAsync();
        var totalIncome = list.Where(v => v.VoucherType == "Income").Sum(v => v.Amount);
        var totalExpense = list.Where(v => v.VoucherType == "Expense").Sum(v => v.Amount);
        return Ok(new { vouchers = list, totalIncome, totalExpense, netProfit = totalIncome - totalExpense });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] AccountingVoucher voucher)
    {
        var count = await _repo.CountAsync();
        voucher.VoucherNumber = $"VCH-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        voucher.CreatedBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "Accountant";
        voucher.CreatedAt = DateTime.UtcNow;
        voucher.UpdatedAt = DateTime.UtcNow;
        voucher.IsActive = true;
        return Ok(await _repo.CreateAsync(voucher));
    }
}
