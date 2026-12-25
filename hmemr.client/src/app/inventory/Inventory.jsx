import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Boxes, CheckCircle, Plus, ShoppingCart } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Inventory() {
  const [activeTab, setActiveTab] = useState('stock'); // 'stock' | 'po'
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);

  const [showItemModal, setShowItemModal] = useState(false);
  const [itemForm, setItemForm] = useState({ itemName: '', category: 'Consumable', unit: 'Box', stockQuantity: 20, reorderLevel: 10, unitPrice: 100 });

  const [showPoModal, setShowPoModal] = useState(false);
  const [poForm, setPoForm] = useState({ vendorName: '', vendorPhone: '', items: [] });

  const loadData = async () => {
    const [iRes, poRes] = await Promise.all([
      apiClient.get('/inventory/items'),
      apiClient.get('/inventory/purchase-orders'),
    ]);
    setItems(iRes.data);
    setOrders(poRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'po' ? 'po' : 'stock');
  }, [searchParams]);

  useEffect(() => {
    loadData();
  }, []);

  const handleAddItem = async (e) => {
    e.preventDefault();
    await apiClient.post('/inventory/items', {
      ...itemForm,
      stockQuantity: Number(itemForm.stockQuantity),
      reorderLevel: Number(itemForm.reorderLevel),
      unitPrice: Number(itemForm.unitPrice),
    });
    setShowItemModal(false);
    setItemForm({ itemName: '', category: 'Consumable', unit: 'Box', stockQuantity: 20, reorderLevel: 10, unitPrice: 100 });
    loadData();
  };

  const addItemToPo = (itemId) => {
    const itm = items.find((i) => i.id === itemId);
    if (!itm) return;
    setPoForm({
      ...poForm,
      items: [...poForm.items, { inventoryItemId: itm.id, itemName: itm.itemName, quantity: 10, unitPrice: itm.unitPrice }],
    });
  };

  const handleCreatePo = async (e) => {
    e.preventDefault();
    if (poForm.items.length === 0) return;
    await apiClient.post('/inventory/purchase-orders', poForm);
    setShowPoModal(false);
    setPoForm({ vendorName: '', vendorPhone: '', items: [] });
    loadData();
  };

  const receivePo = async (id) => {
    await apiClient.post(`/inventory/purchase-orders/${id}/receive`);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Inventory & Procurement</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {activeTab === 'stock' && (
            <button className="btn" onClick={() => setShowItemModal(true)}>
              <Plus size={16} /> Add Inventory Item
            </button>
          )}
          {activeTab === 'po' && (
            <button className="btn" onClick={() => setShowPoModal(true)}>
              <Plus size={16} /> New Purchase Order
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`btn ${activeTab === 'stock' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('stock')}>
          <Boxes size={16} /> Inventory Stock ({items.length})
        </button>
        <button className={`btn ${activeTab === 'po' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('po')}>
          <ShoppingCart size={16} /> Purchase Orders ({orders.length})
        </button>
      </div>

      {/* TAB 1: INVENTORY STOCK */}
      {activeTab === 'stock' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Item Name</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Stock Qty</th>
                <th>Unit Price (₹)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td><strong>{i.itemCode}</strong></td>
                  <td>{i.itemName}</td>
                  <td><span className="badge">{i.category}</span></td>
                  <td>{i.unit}</td>
                  <td>
                    <span className={`badge ${i.stockQuantity <= i.reorderLevel ? 'badge-danger' : 'badge-success'}`}>
                      {i.stockQuantity}
                    </span>
                  </td>
                  <td>₹{i.unitPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: PURCHASE ORDERS */}
      {activeTab === 'po' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>PO #</th>
                <th>Vendor</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan="6">No purchase orders created yet.</td></tr>
              ) : (
                orders.map((po) => (
                  <tr key={po.id}>
                    <td><strong>{po.poNumber || po.pONumber}</strong></td>
                    <td>{po.vendorName} ({po.vendorPhone})</td>
                    <td>{po.items?.map((x) => `${x.itemName} x${x.quantity}`).join(', ')}</td>
                    <td><strong>₹{po.totalAmount}</strong></td>
                    <td>
                      <span className={`badge ${po.status === 'Received' ? 'badge-success' : 'badge-warning'}`}>
                        {po.status}
                      </span>
                    </td>
                    <td>
                      {po.status === 'Pending' && (
                        <button className="btn btn-sm" onClick={() => receivePo(po.id)}>
                          <CheckCircle size={13} /> Receive Goods
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD ITEM MODAL */}
      {showItemModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Add Inventory Item</h3>
            <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group"><label>Item Name *</label><input className="input" value={itemForm.itemName} onChange={(e) => setItemForm({ ...itemForm, itemName: e.target.value })} required /></div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Category</label>
                  <select className="select" value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}>
                    {['Consumable', 'Surgical', 'Equipment', 'Stationery', 'Other'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Unit</label><input className="input" value={itemForm.unit} onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })} /></div>
                <div className="form-group"><label>Stock Qty</label><input className="input" type="number" value={itemForm.stockQuantity} onChange={(e) => setItemForm({ ...itemForm, stockQuantity: e.target.value })} /></div>
                <div className="form-group"><label>Unit Price (₹)</label><input className="input" type="number" value={itemForm.unitPrice} onChange={(e) => setItemForm({ ...itemForm, unitPrice: e.target.value })} /></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowItemModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PO MODAL */}
      {showPoModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>New Purchase Order</h3>
            <form onSubmit={handleCreatePo} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group"><label>Vendor Name *</label><input className="input" value={poForm.vendorName} onChange={(e) => setPoForm({ ...poForm, vendorName: e.target.value })} required /></div>
                <div className="form-group"><label>Vendor Phone</label><input className="input" value={poForm.vendorPhone} onChange={(e) => setPoForm({ ...poForm, vendorPhone: e.target.value })} /></div>
              </div>
              <div className="form-group">
                <label>Add Item to PO</label>
                <select className="select" onChange={(e) => { addItemToPo(e.target.value); e.target.value = ''; }} defaultValue="">
                  <option value="">-- Select Inventory Item --</option>
                  {items.map((i) => <option key={i.id} value={i.id}>{i.itemName} (Current Stock: {i.stockQuantity})</option>)}
                </select>
              </div>
              {poForm.items.map((line, idx) => (
                <div key={idx} className="form-grid">
                  <input className="input" value={line.itemName} readOnly />
                  <input className="input" type="number" min="1" value={line.quantity} onChange={(e) => {
                    const list = [...poForm.items]; list[idx].quantity = Number(e.target.value) || 1; setPoForm({ ...poForm, items: list });
                  }} />
                  <input className="input" type="number" min="0" value={line.unitPrice} onChange={(e) => {
                    const list = [...poForm.items]; list[idx].unitPrice = Number(e.target.value) || 0; setPoForm({ ...poForm, items: list });
                  }} />
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPoModal(false)}>Cancel</button>
                <button type="submit" className="btn">Create Purchase Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
