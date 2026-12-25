import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Accounting() {
  const [data, setData] = useState({ vouchers: [], totalIncome: 0, totalExpense: 0, netProfit: 0 });
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ voucherType: 'Expense', category: 'Utilities', amount: 0, paymentMode: 'Bank', description: '' });

  const loadData = async () => {
    const res = await apiClient.get('/accounting');
    setData(res.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/accounting', { ...form, amount: Number(form.amount) });
    setShowModal(false);
    setForm({ voucherType: 'Expense', category: 'Utilities', amount: 0, paymentMode: 'Bank', description: '' });
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Accounting & Ledger</h1>
        <button className="btn" onClick={() => setShowModal(true)}><Plus size={16} /> New Voucher</button>
      </div>

      <div className="grid-cards">
        <div className="card"><div className="stat-label">Total Income</div><div className="stat-value" style={{ color: '#16a34a' }}>₹{data.totalIncome}</div></div>
        <div className="card"><div className="stat-label">Total Expenses</div><div className="stat-value" style={{ color: '#dc2626' }}>₹{data.totalExpense}</div></div>
        <div className="card"><div className="stat-label">Net Balance</div><div className="stat-value">₹{data.netProfit}</div></div>
      </div>

      <div className="card table-wrap">
        <table>
          <thead><tr><th>Voucher #</th><th>Type</th><th>Category</th><th>Amount</th><th>Mode</th><th>Description</th><th>Date</th></tr></thead>
          <tbody>
            {data.vouchers?.length === 0 ? (
              <tr><td colSpan="7">No accounting vouchers yet.</td></tr>
            ) : (
              data.vouchers?.map((v) => (
                <tr key={v.id}>
                  <td><strong>{v.voucherNumber}</strong></td>
                  <td><span className={`badge ${v.voucherType === 'Income' ? 'badge-success' : 'badge-danger'}`}>{v.voucherType}</span></td>
                  <td>{v.category}</td>
                  <td><strong>₹{v.amount}</strong></td>
                  <td>{v.paymentMode}</td>
                  <td>{v.description}</td>
                  <td>{new Date(v.voucherDate).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Create Accounting Voucher</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Type</label>
                  <select className="select" value={form.voucherType} onChange={(e) => setForm({ ...form, voucherType: e.target.value })}>
                    <option>Expense</option><option>Income</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    <option>Utilities</option><option>Salary</option><option>Maintenance</option><option>Equipment</option><option>Consultation</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group"><label>Amount (₹) *</label><input className="input" type="number" min="1" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div>
                <div className="form-group"><label>Payment Mode</label><select className="select" value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}><option>Bank</option><option>Cash</option><option>UPI</option></select></div>
              </div>
              <div className="form-group"><label>Description</label><input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Voucher</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
