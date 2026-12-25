import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, Plus, Users } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Payroll() {
  const [activeTab, setActiveTab] = useState('payroll'); // 'payroll' | 'incentives'
  const [payrolls, setPayrolls] = useState([]);
  const [incentives, setIncentives] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [showPayModal, setShowPayModal] = useState(false);
  const [payForm, setPayForm] = useState({ employeeName: '', role: 'Nurse', monthYear: '2026-12', basicSalary: 25000, allowances: 5000, deductions: 1000 });

  const [showIncModal, setShowIncModal] = useState(false);
  const [incForm, setIncForm] = useState({ doctorId: '', period: 'Dec 2026', totalBilledAmount: 50000, commissionPercent: 20 });

  const loadData = async () => {
    const [pRes, iRes, dRes] = await Promise.all([
      apiClient.get('/payroll'),
      apiClient.get('/payroll/incentives'),
      apiClient.get('/doctors'),
    ]);
    setPayrolls(pRes.data);
    setIncentives(iRes.data);
    setDoctors(dRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'incentives' ? 'incentives' : 'payroll');
  }, [searchParams]);

  useEffect(() => { loadData(); }, []);

  const handleCreatePayroll = async (e) => {
    e.preventDefault();
    await apiClient.post('/payroll', {
      ...payForm,
      basicSalary: Number(payForm.basicSalary),
      allowances: Number(payForm.allowances),
      deductions: Number(payForm.deductions),
    });
    setShowPayModal(false);
    loadData();
  };

  const markPaid = async (id) => {
    await apiClient.post(`/payroll/${id}/pay`);
    loadData();
  };

  const handleCreateIncentive = async (e) => {
    e.preventDefault();
    await apiClient.post('/payroll/incentives', {
      ...incForm,
      totalBilledAmount: Number(incForm.totalBilledAmount),
      commissionPercent: Number(incForm.commissionPercent),
    });
    setShowIncModal(false);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Payroll & Doctor Incentives</h1>
        <button className="btn" onClick={() => (activeTab === 'payroll' ? setShowPayModal(true) : setShowIncModal(true))}>
          <Plus size={16} /> {activeTab === 'payroll' ? 'Generate Payslip' : 'Calculate Incentive'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`btn ${activeTab === 'payroll' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('payroll')}>
          <Users size={16} /> Staff Payroll ({payrolls.length})
        </button>
        <button className={`btn ${activeTab === 'incentives' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('incentives')}>
          <Award size={16} /> Doctor Incentives ({incentives.length})
        </button>
      </div>

      {activeTab === 'payroll' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Payslip #</th><th>Employee</th><th>Role</th><th>Month</th><th>Basic + Allow - Ded</th><th>Net Salary</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {payrolls.length === 0 ? (
                <tr><td colSpan="8">No payslips generated yet.</td></tr>
              ) : (
                payrolls.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.paySlipNumber}</strong></td>
                    <td>{p.employeeName}</td>
                    <td>{p.role}</td>
                    <td>{p.monthYear}</td>
                    <td>₹{p.basicSalary} + ₹{p.allowances} - ₹{p.deductions}</td>
                    <td><strong>₹{p.netSalary}</strong></td>
                    <td><span className={`badge ${p.status === 'Paid' ? 'badge-success' : 'badge-warning'}`}>{p.status}</span></td>
                    <td>{p.status === 'Pending' && <button className="btn btn-sm" onClick={() => markPaid(p.id)}>Mark Paid</button>}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'incentives' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Doctor</th><th>Period</th><th>Total Billed</th><th>Commission %</th><th>Incentive Amount</th><th>Status</th></tr></thead>
            <tbody>
              {incentives.length === 0 ? (
                <tr><td colSpan="6">No doctor incentives calculated yet.</td></tr>
              ) : (
                incentives.map((i) => (
                  <tr key={i.id}>
                    <td><strong>{i.doctorName}</strong></td>
                    <td>{i.period}</td>
                    <td>₹{i.totalBilledAmount}</td>
                    <td>{i.commissionPercent}%</td>
                    <td><strong>₹{i.incentiveAmount}</strong></td>
                    <td><span className="badge badge-info">{i.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showPayModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Generate Staff Payslip</h3>
            <form onSubmit={handleCreatePayroll} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group"><label>Employee Name *</label><input className="input" value={payForm.employeeName} onChange={(e) => setPayForm({ ...payForm, employeeName: e.target.value })} required /></div>
                <div className="form-group"><label>Role</label><input className="input" value={payForm.role} onChange={(e) => setPayForm({ ...payForm, role: e.target.value })} /></div>
                <div className="form-group"><label>Month (YYYY-MM)</label><input className="input" value={payForm.monthYear} onChange={(e) => setPayForm({ ...payForm, monthYear: e.target.value })} /></div>
                <div className="form-group"><label>Basic Salary (₹)</label><input className="input" type="number" value={payForm.basicSalary} onChange={(e) => setPayForm({ ...payForm, basicSalary: e.target.value })} /></div>
                <div className="form-group"><label>Allowances (₹)</label><input className="input" type="number" value={payForm.allowances} onChange={(e) => setPayForm({ ...payForm, allowances: e.target.value })} /></div>
                <div className="form-group"><label>Deductions (₹)</label><input className="input" type="number" value={payForm.deductions} onChange={(e) => setPayForm({ ...payForm, deductions: e.target.value })} /></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPayModal(false)}>Cancel</button>
                <button type="submit" className="btn">Generate Payslip</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showIncModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Calculate Doctor Incentive</h3>
            <form onSubmit={handleCreateIncentive} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Doctor *</label>
                <select className="select" value={incForm.doctorId} onChange={(e) => setIncForm({ ...incForm, doctorId: e.target.value })} required>
                  <option value="">-- Select Doctor --</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group"><label>Period</label><input className="input" value={incForm.period} onChange={(e) => setIncForm({ ...incForm, period: e.target.value })} /></div>
                <div className="form-group"><label>Total Billed (₹)</label><input className="input" type="number" value={incForm.totalBilledAmount} onChange={(e) => setIncForm({ ...incForm, totalBilledAmount: e.target.value })} /></div>
                <div className="form-group"><label>Commission (%)</label><input className="input" type="number" value={incForm.commissionPercent} onChange={(e) => setIncForm({ ...incForm, commissionPercent: e.target.value })} /></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowIncModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Incentive</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
