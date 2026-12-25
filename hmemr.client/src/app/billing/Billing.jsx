import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    discount: 0,
    paidAmount: 0,
    paymentMode: 'Cash',
    items: [{ serviceName: 'OPD Consultation', category: 'Consultation', quantity: 1, unitPrice: 500 }],
  });

  const loadData = async () => {
    const [bRes, pRes] = await Promise.all([apiClient.get('/billing'), apiClient.get('/patients')]);
    setBills(bRes.data);
    setPatients(pRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const addItem = () => {
    setForm({
      ...form,
      items: [...form.items, { serviceName: '', category: 'Lab', quantity: 1, unitPrice: 0 }],
    });
  };

  const updateItem = (idx, field, val) => {
    const items = [...form.items];
    items[idx][field] = field === 'quantity' || field === 'unitPrice' ? Number(val) : val;
    setForm({ ...form, items });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/billing', {
      ...form,
      discount: Number(form.discount),
      paidAmount: Number(form.paidAmount),
    });
    setShowModal(false);
    loadData();
  };

  const markPaid = async (bill) => {
    const due = bill.totalAmount - bill.paidAmount;
    if (due <= 0) return;
    await apiClient.post(`/billing/${bill.id}/pay`, { paidAmount: due, paymentMode: 'Cash' });
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>OPD Billing & Invoices</h1>
        <button className="btn" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Create Invoice
        </button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Patient</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Status</th>
              <th>Mode</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr><td colSpan="7">No invoices yet.</td></tr>
            ) : (
              bills.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.invoiceNumber}</strong></td>
                  <td>{b.patientName} ({b.patientCode})</td>
                  <td>₹{b.totalAmount}</td>
                  <td>₹{b.paidAmount}</td>
                  <td>
                    <span className={`badge ${b.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td>{b.paymentMode}</td>
                  <td>
                    {b.paymentStatus !== 'Paid' && (
                      <button className="btn btn-sm" onClick={() => markPaid(b)}>Collect Due</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Create OPD Invoice</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient</label>
                <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Bill Items</label>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>+ Add Service</button>
                </div>
                {form.items.map((item, idx) => (
                  <div key={idx} className="form-grid" style={{ marginBottom: 8 }}>
                    <input className="input" placeholder="Service Name" value={item.serviceName} onChange={(e) => updateItem(idx, 'serviceName', e.target.value)} required />
                    <input className="input" type="number" placeholder="Qty" value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} required />
                    <input className="input" type="number" placeholder="Price" value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)} required />
                  </div>
                ))}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Discount (₹)</label>
                  <input className="input" type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Paid Now (₹)</label>
                  <input className="input" type="number" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select className="select" value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}>
                    <option>Cash</option>
                    <option>UPI</option>
                    <option>Card</option>
                    <option>Insurance</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Generate Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
