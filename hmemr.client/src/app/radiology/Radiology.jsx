import { useEffect, useState } from 'react';
import { Plus, Printer, Scan } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Radiology() {
  const [reqs, setReqs] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ patientId: '', doctorId: '', imagingType: 'X-Ray', imagingItemName: 'X-Ray Chest PA' });

  const [reportModal, setReportModal] = useState(null);
  const [reportText, setReportText] = useState('');
  const [impression, setImpression] = useState('');
  const [printReport, setPrintReport] = useState(null);

  const loadData = async () => {
    const [rRes, pRes, dRes] = await Promise.all([
      apiClient.get('/radiology'),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setReqs(rRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/radiology', createForm);
    setShowCreate(false);
    loadData();
  };

  const markScanned = async (id) => {
    await apiClient.post(`/radiology/${id}/scan`);
    loadData();
  };

  const saveReport = async (e) => {
    e.preventDefault();
    await apiClient.post(`/radiology/${reportModal.id}/report`, { reportText, impression });
    setReportModal(null);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Radiology & Imaging</h1>
        <button className="btn" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> New Imaging Order
        </button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Imaging #</th>
              <th>Patient</th>
              <th>Modality</th>
              <th>Study Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reqs.length === 0 ? (
              <tr><td colSpan="6">No radiology requisitions yet.</td></tr>
            ) : (
              reqs.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.imagingNumber}</strong></td>
                  <td>{r.patientName} ({r.patientCode})</td>
                  <td><span className="badge badge-info">{r.imagingType}</span></td>
                  <td>{r.imagingItemName}</td>
                  <td>
                    <span className={`badge ${r.status === 'Reported' ? 'badge-success' : r.status === 'Scanned' ? 'badge-info' : 'badge-warning'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    {r.status === 'Pending' && (
                      <button className="btn btn-sm" onClick={() => markScanned(r.id)}><Scan size={13} /> Mark Scanned</button>
                    )}
                    {r.status !== 'Reported' && (
                      <button className="btn btn-sm" onClick={() => { setReportModal(r); setReportText(r.reportText || ''); setImpression(r.impression || ''); }}>
                        Add Report
                      </button>
                    )}
                    {r.status === 'Reported' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => setPrintReport(r)}>
                        <Printer size={13} /> Print Report
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showCreate && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>New Imaging Order</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={createForm.patientId} onChange={(e) => setCreateForm({ ...createForm, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Modality</label>
                  <select className="select" value={createForm.imagingType} onChange={(e) => setCreateForm({ ...createForm, imagingType: e.target.value })}>
                    {['X-Ray', 'Ultrasound', 'CT Scan', 'MRI', 'ECG'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Study / Scan Name *</label>
                  <input className="input" value={createForm.imagingItemName} onChange={(e) => setCreateForm({ ...createForm, imagingItemName: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Referred By</label>
                <select className="select" value={createForm.doctorId} onChange={(e) => setCreateForm({ ...createForm, doctorId: e.target.value })}>
                  <option value="">-- Walk-in --</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn">Create Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reportModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Radiology Report — {reportModal.imagingItemName}</h3>
            <form onSubmit={saveReport} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Findings / Report Details *</label>
                <textarea className="textarea" rows="5" value={reportText} onChange={(e) => setReportText(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Impression *</label>
                <input className="input" value={impression} onChange={(e) => setImpression(e.target.value)} required />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setReportModal(null)}>Cancel</button>
                <button type="submit" className="btn">Save & Publish Report</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {printReport && (
        <div className="modal-backdrop">
          <div className="modal">
            <div style={{ border: '1px solid #cbd5e1', padding: 20, borderRadius: 10 }}>
              <div style={{ borderBottom: '2px solid #0f766e', paddingBottom: 8, marginBottom: 12 }}>
                <h2 style={{ margin: 0, color: '#0f766e' }}>HMEMR RADIOLOGY & IMAGING</h2>
                <div style={{ fontSize: 13, color: '#64748b' }}>{printReport.imagingNumber} • {printReport.imagingType}</div>
              </div>
              <div style={{ fontSize: 14, marginBottom: 12 }}>
                <strong>Patient:</strong> {printReport.patientName} ({printReport.patientCode}) | <strong>Study:</strong> {printReport.imagingItemName}
              </div>
              <div style={{ fontSize: 14, whiteSpace: 'pre-wrap', marginBottom: 12 }}>{printReport.reportText}</div>
              <div style={{ fontSize: 14 }}><strong>Impression:</strong> {printReport.impression}</div>
              <div style={{ fontSize: 13, marginTop: 10, color: '#64748b' }}>Reported by: {printReport.reportedBy}</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPrintReport(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}><Printer size={15} /> Print Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
