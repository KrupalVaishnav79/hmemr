using Hmemr.Core.Models;
using Hmemr.Core.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Hmemr.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InventoryController : ControllerBase
{
    private readonly InventoryService _service;
    public InventoryController(InventoryService service) => _service = service;

    [HttpGet("items")]
    public async Task<IActionResult> GetItems() => Ok(await _service.GetItemsAsync());

    [HttpPost("items")]
    public async Task<IActionResult> AddItem([FromBody] InventoryItem item) =>
        Ok(await _service.AddItemAsync(item));

    [HttpGet("purchase-orders")]
    public async Task<IActionResult> GetPurchaseOrders() => Ok(await _service.GetPurchaseOrdersAsync());

    [HttpPost("purchase-orders")]
    public async Task<IActionResult> CreatePurchaseOrder([FromBody] PurchaseOrder po) =>
        Ok(await _service.CreatePurchaseOrderAsync(po));

    [HttpPost("purchase-orders/{id}/receive")]
    public async Task<IActionResult> ReceivePurchaseOrder(string id)
    {
        var updated = await _service.ReceivePurchaseOrderAsync(id);
        return updated == null ? BadRequest(new { message = "Order not found or already received" }) : Ok(updated);
    }
}
