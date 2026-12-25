import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Maternity() {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    gravida: 1,
    para: 0,
    deliveryType: 'Normal',
    deliveryDate: new Date().toISOString().split('T')[0],
    babyGender: 'Female',
    babyWeightKg: '3.1 kg',
    apgarScore: '9/10',
    doctorName: '',
    notes: '',
  });

  const loadData = async () => {
    const [mRes, pRes, dRes] = await Promise.all([
      apiClient.get('/maternity'),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setRecords(mRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/maternity', { ...form, gravida: Number(form.gravida), para: Number(form.para) });
    setShowModal(false);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Maternity & Delivery Records</h1>
        <button className="btn" onClick={() => setShowModal(true)}><Plus size={16} /> Add Maternity Record</button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Record #</th><th>Mother</th><th>G / P</th><th>Type</th><th>Delivery Date</th><th>Baby Details</th><th>Doctor</th></tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr><td colSpan="7">No maternity records yet.</td></tr>
            ) : (
              records.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.recordNumber}</strong></td>
                  <td>{r.patientName} ({r.patientCode})</td>
                  <td>G{r.gravida} P{r.para}</td>
                  <td><span className="badge badge-info">{r.deliveryType}</span></td>
                  <td>{r.deliveryDate ? new Date(r.deliveryDate).toLocaleDateString() : '-'}</td>
                  <td>{r.babyGender} • {r.babyWeightKg} (APGAR: {r.apgarScore})</td>
                  <td>{r.doctorName}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>New Maternity / Delivery Record</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Mother (Patient) *</label>
                <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group"><label>Gravida</label><input className="input" type="number" value={form.gravida} onChange={(e) => setForm({ ...form, gravida: e.target.value })} /></div>
                <div className="form-group"><label>Para</label><input className="input" type="number" value={form.para} onChange={(e) => setForm({ ...form, para: e.target.value })} /></div>
                <div className="form-group">
                  <label>Delivery Type</label>
                  <select className="select" value={form.deliveryType} onChange={(e) => setForm({ ...form, deliveryType: e.target.value })}>
                    <option>Normal</option><option>C-Section</option><option>Assisted</option><option>ANC Visit</option>
                  </select>
                </div>
                <div className="form-group"><label>Date</label><input className="input" type="date" value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} /></div>
                <div className="form-group"><label>Baby Gender</label><select className="select" value={form.babyGender} onChange={(e) => setForm({ ...form, babyGender: e.target.value })}><option>Female</option><option>Male</option></select></div>
                <div className="form-group"><label>Baby Weight</label><input className="input" value={form.babyWeightKg} onChange={(e) => setForm({ ...form, babyWeightKg: e.target.value })} /></div>
                <div className="form-group"><label>APGAR Score</label><input className="input" value={form.apgarScore} onChange={(e) => setForm({ ...form, apgarScore: e.target.value })} /></div>
                <div className="form-group">
                  <label>Doctor</label>
                  <select className="select" value={form.doctorName} onChange={(e) => setForm({ ...form, doctorName: e.target.value })}>
                    <option value="">-- Select --</option>
                    {doctors.map((d) => <option key={d.id} value={d.fullName}>{d.fullName}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
