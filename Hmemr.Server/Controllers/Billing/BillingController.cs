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

    // Service Price Master
    [HttpGet("services")]
    public async Task<IActionResult> GetServices() => Ok(await _service.GetServiceItemsAsync());

    [HttpPost("services")]
    [Authorize(Roles = "Admin,BillingStaff")]
    public async Task<IActionResult> CreateService([FromBody] BillingServiceItem item) =>
        Ok(await _service.CreateServiceItemAsync(item));

    // Patient Deposits / Advance
    [HttpGet("deposits")]
    public async Task<IActionResult> GetDeposits([FromQuery] string? patientId = null) =>
        Ok(await _service.GetDepositsAsync(patientId));

    [HttpGet("deposits/balance/{patientId}")]
    public async Task<IActionResult> GetDepositBalance(string patientId) =>
        Ok(new { balance = await _service.GetPatientDepositBalanceAsync(patientId) });

    [HttpPost("deposits")]
    public async Task<IActionResult> AddDeposit([FromBody] PatientDeposit deposit)
    {
        deposit.ReceivedBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "System";
        return Ok(await _service.AddDepositAsync(deposit));
    }
}
