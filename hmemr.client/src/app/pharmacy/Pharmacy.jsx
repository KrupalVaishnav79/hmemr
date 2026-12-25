import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, Pill, Plus, Printer, Receipt } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Pharmacy() {
  const [activeTab, setActiveTab] = useState('dispense'); // 'dispense' | 'stock'
  const [medicines, setMedicines] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);

  const [showSaleModal, setShowSaleModal] = useState(false);
  const [saleForm, setSaleForm] = useState({
    patientId: '',
    doctorName: '',
    discount: 0,
    paymentMode: 'Cash',
    items: [],
  });

  const [showMedModal, setShowMedModal] = useState(false);
  const [medForm, setMedForm] = useState({
    medicineName: '',
    genericName: '',
    category: 'Tablet',
    batchNumber: '',
    expiryDate: '',
    stockQuantity: 100,
    reorderLevel: 20,
    unitPrice: 10,
  });

  const [printReceipt, setPrintReceipt] = useState(null);

  const loadData = async () => {
    const [mRes, iRes, pRes] = await Promise.all([
      apiClient.get('/pharmacy/medicines'),
      apiClient.get('/pharmacy/invoices'),
      apiClient.get('/patients'),
    ]);
    setMedicines(mRes.data);
    setInvoices(iRes.data);
    setPatients(pRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'stock' ? 'stock' : 'dispense');
  }, [searchParams]);

  useEffect(() => {
    loadData();
  }, []);

  const addMedicineToSale = (medId) => {
    const med = medicines.find((m) => m.id === medId);
    if (!med) return;
    setSaleForm({
      ...saleForm,
      items: [
        ...saleForm.items,
        { medicineId: med.id, medicineName: med.medicineName, batchNumber: med.batchNumber, quantity: 1, unitPrice: med.unitPrice },
      ],
    });
  };

  const updateSaleQty = (idx, qty) => {
    const list = [...saleForm.items];
    list[idx].quantity = Math.max(1, Number(qty) || 1);
    setSaleForm({ ...saleForm, items: list });
  };

  const saleSubTotal = saleForm.items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  const saleNet = Math.max(0, saleSubTotal - Number(saleForm.discount || 0));

  const handleDispense = async (e) => {
    e.preventDefault();
    if (saleForm.items.length === 0) return;
    const { data } = await apiClient.post('/pharmacy/dispense', {
      ...saleForm,
      discount: Number(saleForm.discount) || 0,
      paidAmount: saleNet,
    });
    setShowSaleModal(false);
    setSaleForm({ patientId: '', doctorName: '', discount: 0, paymentMode: 'Cash', items: [] });
    setPrintReceipt(data);
    loadData();
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    await apiClient.post('/pharmacy/medicines', {
      ...medForm,
      stockQuantity: Number(medForm.stockQuantity),
      reorderLevel: Number(medForm.reorderLevel),
      unitPrice: Number(medForm.unitPrice),
      expiryDate: medForm.expiryDate ? new Date(medForm.expiryDate).toISOString() : new Date(Date.now() + 365 * 86400000).toISOString(),
    });
    setShowMedModal(false);
    loadData();
  };

  const restock = async (med) => {
    await apiClient.post(`/pharmacy/medicines/${med.id}/restock`, { quantity: 50 });
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Pharmacy & Dispensary</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          {activeTab === 'dispense' && (
            <button className="btn" onClick={() => setShowSaleModal(true)}>
              <Plus size={16} /> New Dispense / Sale
            </button>
          )}
          {activeTab === 'stock' && (
            <button className="btn" onClick={() => setShowMedModal(true)}>
              <Plus size={16} /> Add Medicine
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`btn ${activeTab === 'dispense' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('dispense')}>
          <Receipt size={16} /> Dispensary Sales ({invoices.length})
        </button>
        <button className={`btn ${activeTab === 'stock' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('stock')}>
          <Package size={16} /> Medicine Stock ({medicines.length})
        </button>
      </div>

      {/* TAB 1: DISPENSARY SALES */}
      {activeTab === 'dispense' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Patient</th>
                <th>Items</th>
                <th>Total</th>
                <th>Mode</th>
                <th>Dispensed By</th>
                <th>Date</th>
                <th>Print</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr><td colSpan="8">No pharmacy sales yet.</td></tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td><strong>{inv.invoiceNumber}</strong></td>
                    <td>{inv.patientName} ({inv.patientCode})</td>
                    <td>{inv.items?.map((i) => `${i.medicineName} x${i.quantity}`).join(', ')}</td>
                    <td><strong>₹{inv.totalAmount}</strong></td>
                    <td>{inv.paymentMode}</td>
                    <td>{inv.dispensedBy}</td>
                    <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => setPrintReceipt(inv)}>
                        <Printer size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: MEDICINE STOCK */}
      {activeTab === 'stock' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Medicine Name</th>
                <th>Generic / Category</th>
                <th>Batch</th>
                <th>Expiry</th>
                <th>Stock Qty</th>
                <th>MRP (₹)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {medicines.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.medicineCode}</strong></td>
                  <td><Pill size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />{m.medicineName}</td>
                  <td>{m.genericName} • <span className="badge">{m.category}</span></td>
                  <td>{m.batchNumber}</td>
                  <td>{new Date(m.expiryDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${m.stockQuantity <= m.reorderLevel ? 'badge-danger' : 'badge-success'}`}>
                      {m.stockQuantity}
                    </span>
                  </td>
                  <td>₹{m.unitPrice}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => restock(m)}>+50 Stock</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* NEW DISPENSE MODAL */}
      {showSaleModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 720 }}>
            <h3 style={{ marginTop: 0 }}>Dispense Medicines</h3>
            <form onSubmit={handleDispense} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient *</label>
                  <select className="select" value={saleForm.patientId} onChange={(e) => setSaleForm({ ...saleForm, patientId: e.target.value })} required>
                    <option value="">-- Select Patient --</option>
                    {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Prescribed By Doctor</label>
                  <input className="input" value={saleForm.doctorName} onChange={(e) => setSaleForm({ ...saleForm, doctorName: e.target.value })} />
                </div>
              </div>

              <div className="form-group">
                <label>Add Medicine from Stock</label>
                <select className="select" onChange={(e) => { addMedicineToSale(e.target.value); e.target.value = ''; }} defaultValue="">
                  <option value="">-- Select Medicine --</option>
                  {medicines.filter((m) => m.stockQuantity > 0).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.medicineName} (Batch: {m.batchNumber} | Stock: {m.stockQuantity} | ₹{m.unitPrice})
                    </option>
                  ))}
                </select>
              </div>

              {saleForm.items.length > 0 && (
                <table>
                  <thead>
                    <tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Rate</th><th>Total</th></tr>
                  </thead>
                  <tbody>
                    {saleForm.items.map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.medicineName}</td>
                        <td>{item.batchNumber}</td>
                        <td><input className="input" style={{ width: 70 }} type="number" min="1" value={item.quantity} onChange={(e) => updateSaleQty(idx, e.target.value)} /></td>
                        <td>₹{item.unitPrice}</td>
                        <td>₹{(item.quantity * item.unitPrice).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <div className="form-grid">
                <div className="form-group">
                  <label>Discount (₹)</label>
                  <input className="input" type="number" min="0" value={saleForm.discount} onChange={(e) => setSaleForm({ ...saleForm, discount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select className="select" value={saleForm.paymentMode} onChange={(e) => setSaleForm({ ...saleForm, paymentMode: e.target.value })}>
                    <option>Cash</option><option>UPI</option><option>Card</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowSaleModal(false)}>Cancel</button>
                <button type="submit" className="btn">Dispense & Print (₹{saleNet.toFixed(2)})</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD MEDICINE MODAL */}
      {showMedModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Add Medicine to Stock</h3>
            <form onSubmit={handleAddMedicine} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group"><label>Medicine Name *</label><input className="input" value={medForm.medicineName} onChange={(e) => setMedForm({ ...medForm, medicineName: e.target.value })} required /></div>
                <div className="form-group"><label>Generic Name</label><input className="input" value={medForm.genericName} onChange={(e) => setMedForm({ ...medForm, genericName: e.target.value })} /></div>
                <div className="form-group">
                  <label>Category</label>
                  <select className="select" value={medForm.category} onChange={(e) => setMedForm({ ...medForm, category: e.target.value })}>
                    {['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Other'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Batch Number</label><input className="input" value={medForm.batchNumber} onChange={(e) => setMedForm({ ...medForm, batchNumber: e.target.value })} /></div>
                <div className="form-group"><label>Expiry Date</label><input className="input" type="date" value={medForm.expiryDate} onChange={(e) => setMedForm({ ...medForm, expiryDate: e.target.value })} /></div>
                <div className="form-group"><label>Stock Qty</label><input className="input" type="number" value={medForm.stockQuantity} onChange={(e) => setMedForm({ ...medForm, stockQuantity: e.target.value })} /></div>
                <div className="form-group"><label>Unit Price (₹)</label><input className="input" type="number" step="0.01" value={medForm.unitPrice} onChange={(e) => setMedForm({ ...medForm, unitPrice: e.target.value })} /></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowMedModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Medicine</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT RECEIPT */}
      {printReceipt && (
        <div className="modal-backdrop">
          <div className="modal">
            <div style={{ border: '1px solid #cbd5e1', padding: 20, borderRadius: 10 }}>
              <h2 style={{ margin: 0, color: '#0f766e' }}>HMEMR PHARMACY RECEIPT</h2>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>{printReceipt.invoiceNumber} • {new Date(printReceipt.createdAt).toLocaleDateString()}</div>
              <div style={{ fontSize: 14, marginBottom: 10 }}><strong>Patient:</strong> {printReceipt.patientName} ({printReceipt.patientCode})</div>
              <table style={{ marginBottom: 10 }}>
                <thead><tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Rate</th><th>Total</th></tr></thead>
                <tbody>
                  {printReceipt.items?.map((i, idx) => (
                    <tr key={idx}><td>{i.medicineName}</td><td>{i.batchNumber}</td><td>{i.quantity}</td><td>₹{i.unitPrice}</td><td>₹{(i.quantity * i.unitPrice).toFixed(2)}</td></tr>
                  ))}
                </tbody>
              </table>
              <div style={{ textAlign: 'right', fontSize: 14 }}>
                <div>SubTotal: ₹{printReceipt.subTotal} | Discount: ₹{printReceipt.discount}</div>
                <div><strong>Total Paid ({printReceipt.paymentMode}): ₹{printReceipt.totalAmount}</strong></div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPrintReceipt(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}><Printer size={15} /> Print</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
