using System.Security.Claims;
using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Hmemr.Server.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BillingController : ControllerBase
{
    private readonly BillingService _service;

    public BillingController(BillingService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id)
    {
        var bill = await _service.GetByIdAsync(id);
        return bill == null ? NotFound() : Ok(bill);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Bill bill)
    {
        bill.BilledBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "System";
        var created = await _service.CreateAsync(bill);
        return Ok(created);
    }

    [HttpPost("{id}/pay")]
    public async Task<IActionResult> RecordPayment(string id, [FromBody] RecordPaymentRequest req)
    {
        var ok = await _service.RecordPaymentAsync(id, req.PaidAmount, req.PaymentMode);
        return ok ? NoContent() : NotFound();
    }
}
