import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function ClinicalWorkbench() {
  const [notes, setNotes] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    doctorId: '',
    chiefComplaint: '',
    diagnosis: '',
    advice: '',
    vitals: { bloodPressure: '120/80', temperature: '98.6 F', pulse: '72 bpm', weight: '68 kg' },
    prescriptions: [{ medicineName: '', dosage: '', frequency: '1-0-1', duration: '5 days', instructions: 'After food' }],
  });

  const loadData = async () => {
    const [nRes, pRes, dRes] = await Promise.all([
      apiClient.get('/clinicalnotes'),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setNotes(nRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const addMedicine = () => {
    setForm({
      ...form,
      prescriptions: [...form.prescriptions, { medicineName: '', dosage: '', frequency: '1-0-1', duration: '5 days', instructions: 'After food' }],
    });
  };

  const updateMedicine = (idx, field, val) => {
    const list = [...form.prescriptions];
    list[idx][field] = val;
    setForm({ ...form, prescriptions: list });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/clinicalnotes', form);
    setShowModal(false);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Clinical / EMR Workbench</h1>
        <button className="btn" onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Clinical Note
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {notes.length === 0 ? (
          <div className="card">No clinical consultations recorded yet.</div>
        ) : (
          notes.map((n) => (
            <div className="card" key={n.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div>
                  <strong>{n.patientName}</strong> • <span style={{ color: '#64748b' }}>Consulted by {n.doctorName}</span>
                </div>
                <span style={{ fontSize: 13, color: '#64748b' }}>{new Date(n.visitDate).toLocaleString()}</span>
              </div>
              <div style={{ fontSize: 14, marginBottom: 6 }}>
                <strong>Complaint:</strong> {n.chiefComplaint} | <strong>Diagnosis:</strong> {n.diagnosis}
              </div>
              <div style={{ fontSize: 13, color: '#475569', marginBottom: 8 }}>
                BP: {n.vitals?.bloodPressure} • Temp: {n.vitals?.temperature} • Pulse: {n.vitals?.pulse} • Weight: {n.vitals?.weight}
              </div>
              {n.prescriptions?.length > 0 && (
                <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, fontSize: 13 }}>
                  <strong>Rx:</strong>
                  <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                    {n.prescriptions.map((rx, i) => (
                      <li key={i}>{rx.medicineName} ({rx.dosage}) — {rx.frequency} for {rx.duration} ({rx.instructions})</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Record Consultation & Prescription</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient</label>
                  <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                    <option value="">-- Select Patient --</option>
                    {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Doctor</label>
                  <select className="select" value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} required>
                    <option value="">-- Select Doctor --</option>
                    {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>BP</label>
                  <input className="input" value={form.vitals.bloodPressure} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, bloodPressure: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Temp</label>
                  <input className="input" value={form.vitals.temperature} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, temperature: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Pulse</label>
                  <input className="input" value={form.vitals.pulse} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, pulse: e.target.value } })} />
                </div>
                <div className="form-group">
                  <label>Weight</label>
                  <input className="input" value={form.vitals.weight} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, weight: e.target.value } })} />
                </div>
              </div>

              <div className="form-group">
                <label>Chief Complaint</label>
                <input className="input" value={form.chiefComplaint} onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Diagnosis</label>
                <input className="input" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} required />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Prescriptions</label>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addMedicine}>+ Add Medicine</button>
                </div>
                {form.prescriptions.map((rx, idx) => (
                  <div key={idx} className="form-grid" style={{ marginBottom: 8 }}>
                    <input className="input" placeholder="Medicine" value={rx.medicineName} onChange={(e) => updateMedicine(idx, 'medicineName', e.target.value)} required />
                    <input className="input" placeholder="Dosage (500mg)" value={rx.dosage} onChange={(e) => updateMedicine(idx, 'dosage', e.target.value)} />
                    <input className="input" placeholder="Freq (1-0-1)" value={rx.frequency} onChange={(e) => updateMedicine(idx, 'frequency', e.target.value)} />
                    <input className="input" placeholder="Duration (5 days)" value={rx.duration} onChange={(e) => updateMedicine(idx, 'duration', e.target.value)} />
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Clinical Note</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
