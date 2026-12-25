using System.Security.Claims;
using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

public class RestockRequest
{
    public int Quantity { get; set; }
}

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PharmacyController : ControllerBase
{
    private readonly PharmacyService _service;
    public PharmacyController(PharmacyService service) => _service = service;

    [HttpGet("medicines")]
    public async Task<IActionResult> GetMedicines() => Ok(await _service.GetMedicinesAsync());

    [HttpPost("medicines")]
    public async Task<IActionResult> AddMedicine([FromBody] Medicine medicine) =>
        Ok(await _service.AddMedicineAsync(medicine));

    [HttpPost("medicines/{id}/restock")]
    public async Task<IActionResult> Restock(string id, [FromBody] RestockRequest req)
    {
        var updated = await _service.RestockMedicineAsync(id, req.Quantity);
        return updated == null ? NotFound() : Ok(updated);
    }

    [HttpGet("invoices")]
    public async Task<IActionResult> GetInvoices() => Ok(await _service.GetInvoicesAsync());

    [HttpPost("dispense")]
    public async Task<IActionResult> Dispense([FromBody] PharmacyInvoice invoice)
    {
        invoice.DispensedBy = User.FindFirstValue("fullName") ?? User.Identity?.Name ?? "Pharmacist";
        return Ok(await _service.DispenseAsync(invoice));
    }
}
