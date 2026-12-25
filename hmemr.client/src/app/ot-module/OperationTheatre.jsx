import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function OperationTheatre() {
  const [bookings, setBookings] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    procedureName: '',
    otRoom: 'OT-1',
    surgeonName: '',
    anesthetistName: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    preOpNotes: '',
  });

  const loadData = async () => {
    const [oRes, pRes, dRes] = await Promise.all([
      apiClient.get('/ot'),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setBookings(oRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/ot', form);
    setShowModal(false);
    loadData();
  };

  const updateStatus = async (id, status) => {
    await apiClient.patch(`/ot/${id}/status`, { status });
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Operation Theatre (OT)</h1>
        <button className="btn" onClick={() => setShowModal(true)}><Plus size={16} /> Book Surgery</button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>OT #</th><th>Patient</th><th>Procedure</th><th>OT Room</th><th>Surgeon / Anesthetist</th><th>Date</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan="8">No OT bookings yet.</td></tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id}>
                  <td><strong>{b.otNumber}</strong></td>
                  <td>{b.patientName} ({b.patientCode})</td>
                  <td>{b.procedureName}</td>
                  <td><span className="badge">{b.otRoom}</span></td>
                  <td><div>{b.surgeonName}</div><div style={{ fontSize: 12, color: '#64748b' }}>{b.anesthetistName}</div></td>
                  <td>{new Date(b.scheduledDate).toLocaleDateString()}</td>
                  <td><span className="badge badge-info">{b.status}</span></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    {b.status === 'Scheduled' && <button className="btn btn-sm" onClick={() => updateStatus(b.id, 'InProgress')}>Start</button>}
                    {b.status === 'InProgress' && <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(b.id, 'Completed')}>Complete</button>}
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
            <h3 style={{ marginTop: 0 }}>Schedule OT Surgery</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group"><label>Procedure Name *</label><input className="input" value={form.procedureName} onChange={(e) => setForm({ ...form, procedureName: e.target.value })} required /></div>
                <div className="form-group">
                  <label>OT Room</label>
                  <select className="select" value={form.otRoom} onChange={(e) => setForm({ ...form, otRoom: e.target.value })}>
                    <option>OT-1</option><option>OT-2</option><option>Emergency OT</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Surgeon *</label>
                  <select className="select" value={form.surgeonName} onChange={(e) => setForm({ ...form, surgeonName: e.target.value })} required>
                    <option value="">-- Select Surgeon --</option>
                    {doctors.map((d) => <option key={d.id} value={d.fullName}>{d.fullName}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Anesthetist</label><input className="input" value={form.anesthetistName} onChange={(e) => setForm({ ...form, anesthetistName: e.target.value })} /></div>
                <div className="form-group"><label>Scheduled Date</label><input className="input" type="date" value={form.scheduledDate} onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Pre-Op Notes</label><input className="input" value={form.preOpNotes} onChange={(e) => setForm({ ...form, preOpNotes: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Book OT</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
