import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Emergency() {
  const [cases, setCases] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    triageLevel: 'Yellow',
    modeOfArrival: 'Walk-in',
    chiefComplaint: '',
    vitals: 'BP 120/80, Pulse 88, SpO2 97%',
  });

  const loadData = async () => {
    const [eRes, pRes] = await Promise.all([apiClient.get('/emergency'), apiClient.get('/patients')]);
    setCases(eRes.data);
    setPatients(pRes.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/emergency', form);
    setShowModal(false);
    loadData();
  };

  const updateDisposition = async (id, disposition) => {
    await apiClient.patch(`/emergency/${id}/disposition`, { disposition });
    loadData();
  };

  const triageBadge = (t) => (t === 'Red' ? 'badge-danger' : t === 'Yellow' ? 'badge-warning' : 'badge-success');

  return (
    <div>
      <div className="page-header">
        <h1>Emergency / Casualty (ER)</h1>
        <button className="btn" onClick={() => setShowModal(true)}><Plus size={16} /> Register ER Case</button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>ER #</th><th>Patient</th><th>Triage</th><th>Arrival</th><th>Complaint & Vitals</th><th>Disposition</th><th>Action</th></tr>
          </thead>
          <tbody>
            {cases.length === 0 ? (
              <tr><td colSpan="7">No emergency cases registered.</td></tr>
            ) : (
              cases.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.erNumber}</strong></td>
                  <td>{c.patientName} ({c.patientCode})</td>
                  <td><span className={`badge ${triageBadge(c.triageLevel)}`}>{c.triageLevel}</span></td>
                  <td>{c.modeOfArrival}</td>
                  <td><div>{c.chiefComplaint}</div><div style={{ fontSize: 12, color: '#64748b' }}>{c.vitals}</div></td>
                  <td><span className="badge badge-info">{c.disposition}</span></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    {c.disposition === 'UnderObservation' && (
                      <>
                        <button className="btn btn-sm" onClick={() => updateDisposition(c.id, 'AdmittedToIPD')}>Admit IPD</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => updateDisposition(c.id, 'Discharged')}>Discharge</button>
                      </>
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
            <h3 style={{ marginTop: 0 }}>Register Emergency Case</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Triage Level</label>
                  <select className="select" value={form.triageLevel} onChange={(e) => setForm({ ...form, triageLevel: e.target.value })}>
                    <option value="Red">Red (Critical)</option>
                    <option value="Yellow">Yellow (Urgent)</option>
                    <option value="Green">Green (Non-Urgent)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Mode of Arrival</label>
                  <select className="select" value={form.modeOfArrival} onChange={(e) => setForm({ ...form, modeOfArrival: e.target.value })}>
                    <option>Walk-in</option><option>Ambulance</option><option>Police</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Chief Complaint *</label><input className="input" value={form.chiefComplaint} onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })} required /></div>
              <div className="form-group"><label>Initial Vitals</label><input className="input" value={form.vitals} onChange={(e) => setForm({ ...form, vitals: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save ER Case</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
