using Hmemr.Core.Models;
using Hmemr.Core.Repositories.Interfaces;

namespace Hmemr.Core.Services;

public class InventoryService
{
    private readonly IInventoryItemRepository _items;
    private readonly IPurchaseOrderRepository _orders;

    public InventoryService(IInventoryItemRepository items, IPurchaseOrderRepository orders)
    {
        _items = items;
        _orders = orders;
    }

    public Task<List<InventoryItem>> GetItemsAsync() => _items.GetAllAsync();

    public async Task<InventoryItem> AddItemAsync(InventoryItem item)
    {
        var count = await _items.CountAsync();
        if (string.IsNullOrWhiteSpace(item.ItemCode))
            item.ItemCode = $"ITM-{(count + 1):D3}";
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        item.IsActive = true;
        return await _items.CreateAsync(item);
    }

    public Task<List<PurchaseOrder>> GetPurchaseOrdersAsync() => _orders.GetAllAsync();

    public async Task<PurchaseOrder> CreatePurchaseOrderAsync(PurchaseOrder po)
    {
        foreach (var line in po.Items)
        {
            if (string.IsNullOrWhiteSpace(line.InventoryItemId)) continue;
            var item = await _items.GetByIdAsync(line.InventoryItemId);
            if (item != null)
            {
                line.ItemName = item.ItemName;
                if (line.UnitPrice <= 0) line.UnitPrice = item.UnitPrice;
            }
        }

        po.TotalAmount = po.Items.Sum(i => i.Quantity * i.UnitPrice);
        var count = await _orders.CountAsync();
        po.PONumber = $"PO-{DateTime.UtcNow.Year}-{(count + 1):D4}";
        po.Status = "Pending";
        po.CreatedAt = DateTime.UtcNow;
        po.UpdatedAt = DateTime.UtcNow;
        po.IsActive = true;
        return await _orders.CreateAsync(po);
    }

    public async Task<PurchaseOrder?> ReceivePurchaseOrderAsync(string id)
    {
        var po = await _orders.GetByIdAsync(id);
        if (po == null || po.Status == "Received") return null;

        foreach (var line in po.Items)
        {
            if (string.IsNullOrWhiteSpace(line.InventoryItemId)) continue;
            var item = await _items.GetByIdAsync(line.InventoryItemId);
            if (item != null)
            {
                item.StockQuantity += line.Quantity;
                item.UpdatedAt = DateTime.UtcNow;
                await _items.UpdateAsync(item.Id, item);
            }
        }

        po.Status = "Received";
        po.ReceivedDate = DateTime.UtcNow;
        po.UpdatedAt = DateTime.UtcNow;
        await _orders.UpdateAsync(po.Id, po);
        return po;
    }
}
