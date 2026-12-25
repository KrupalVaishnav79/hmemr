import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HeartHandshake, Plus, ShieldCheck } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function InsuranceClaims() {
  const [activeTab, setActiveTab] = useState('claims'); // 'claims' | 'ssu'
  const [claims, setClaims] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [patients, setPatients] = useState([]);

  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimForm, setClaimForm] = useState({ patientId: '', providerName: '', policyNumber: '', claimedAmount: 0, remarks: '' });

  const [showSsuModal, setShowSsuModal] = useState(false);
  const [ssuForm, setSsuForm] = useState({ schemeName: '', discountPercent: 50, description: '' });

  const loadData = async () => {
    const [cRes, sRes, pRes] = await Promise.all([
      apiClient.get('/insurance/claims'),
      apiClient.get('/insurance/ssu'),
      apiClient.get('/patients'),
    ]);
    setClaims(cRes.data);
    setSchemes(sRes.data);
    setPatients(pRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'ssu' ? 'ssu' : 'claims');
  }, [searchParams]);

  useEffect(() => { loadData(); }, []);

  const handleCreateClaim = async (e) => {
    e.preventDefault();
    await apiClient.post('/insurance/claims', { ...claimForm, claimedAmount: Number(claimForm.claimedAmount) });
    setShowClaimModal(false);
    loadData();
  };

  const updateClaimStatus = async (claim, status) => {
    await apiClient.patch(`/insurance/claims/${claim.id}`, {
      ...claim,
      status,
      approvedAmount: status === 'Approved' || status === 'Settled' ? claim.claimedAmount : 0,
    });
    loadData();
  };

  const handleCreateSsu = async (e) => {
    e.preventDefault();
    await apiClient.post('/insurance/ssu', { ...ssuForm, discountPercent: Number(ssuForm.discountPercent) });
    setShowSsuModal(false);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Insurance Claims & Social Service Unit (SSU)</h1>
        <button className="btn" onClick={() => (activeTab === 'claims' ? setShowClaimModal(true) : setShowSsuModal(true))}>
          <Plus size={16} /> {activeTab === 'claims' ? 'Submit Claim' : 'Add SSU Scheme'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`btn ${activeTab === 'claims' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('claims')}>
          <ShieldCheck size={16} /> Insurance Claims ({claims.length})
        </button>
        <button className={`btn ${activeTab === 'ssu' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('ssu')}>
          <HeartHandshake size={16} /> SSU Charity Schemes ({schemes.length})
        </button>
      </div>

      {activeTab === 'claims' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Claim #</th><th>Patient</th><th>Provider / Policy</th><th>Claimed</th><th>Approved</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {claims.length === 0 ? (
                <tr><td colSpan="7">No insurance claims submitted yet.</td></tr>
              ) : (
                claims.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.claimNumber}</strong></td>
                    <td>{c.patientName} ({c.patientCode})</td>
                    <td>{c.providerName} • {c.policyNumber}</td>
                    <td>₹{c.claimedAmount}</td>
                    <td>₹{c.approvedAmount}</td>
                    <td><span className={`badge ${c.status === 'Settled' ? 'badge-success' : c.status === 'Rejected' ? 'badge-danger' : 'badge-info'}`}>{c.status}</span></td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      {c.status === 'Submitted' && <button className="btn btn-sm" onClick={() => updateClaimStatus(c, 'Approved')}>Approve</button>}
                      {c.status === 'Approved' && <button className="btn btn-secondary btn-sm" onClick={() => updateClaimStatus(c, 'Settled')}>Settle</button>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'ssu' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Scheme Name</th><th>Discount (%)</th><th>Description</th></tr></thead>
            <tbody>
              {schemes.length === 0 ? (
                <tr><td colSpan="3">No SSU charity/discount schemes added yet.</td></tr>
              ) : (
                schemes.map((s) => (
                  <tr key={s.id}><td><strong>{s.schemeName}</strong></td><td><span className="badge badge-success">{s.discountPercent}%</span></td><td>{s.description}</td></tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showClaimModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Submit Insurance Claim</h3>
            <form onSubmit={handleCreateClaim} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={claimForm.patientId} onChange={(e) => setClaimForm({ ...claimForm, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group"><label>Insurance Provider *</label><input className="input" value={claimForm.providerName} onChange={(e) => setClaimForm({ ...claimForm, providerName: e.target.value })} required /></div>
                <div className="form-group"><label>Policy Number *</label><input className="input" value={claimForm.policyNumber} onChange={(e) => setClaimForm({ ...claimForm, policyNumber: e.target.value })} required /></div>
                <div className="form-group"><label>Claimed Amount (₹)</label><input className="input" type="number" value={claimForm.claimedAmount} onChange={(e) => setClaimForm({ ...claimForm, claimedAmount: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Remarks</label><input className="input" value={claimForm.remarks} onChange={(e) => setClaimForm({ ...claimForm, remarks: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowClaimModal(false)}>Cancel</button>
                <button type="submit" className="btn">Submit Claim</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSsuModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Add SSU Charity / Subsidy Scheme</h3>
            <form onSubmit={handleCreateSsu} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group"><label>Scheme Name *</label><input className="input" value={ssuForm.schemeName} onChange={(e) => setSsuForm({ ...ssuForm, schemeName: e.target.value })} required /></div>
              <div className="form-group"><label>Discount (%)</label><input className="input" type="number" value={ssuForm.discountPercent} onChange={(e) => setSsuForm({ ...ssuForm, discountPercent: e.target.value })} /></div>
              <div className="form-group"><label>Description</label><input className="input" value={ssuForm.description} onChange={(e) => setSsuForm({ ...ssuForm, description: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowSsuModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Scheme</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
