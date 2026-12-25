import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FileText, Plus, Printer, Stethoscope, Users } from 'lucide-react';
import apiClient from '../shared/apiClient';

const LAB_OPTIONS = ['Complete Blood Count (CBC)', 'Lipid Profile', 'Liver Function Test (LFT)', 'Blood Sugar (FBS/PPBS)', 'Urine Routine'];
const RAD_OPTIONS = ['X-Ray Chest PA', 'Ultrasound Abdomen', 'ECG (12-Lead)', 'CT Scan Brain'];

const createEmptyNote = () => ({
  patientId: '',
  doctorId: '',
  appointmentId: null,
  chiefComplaint: '',
  diagnosis: '',
  allergiesText: '',
  activeProblemsText: '',
  pastMedicalHistory: '',
  familyHistory: '',
  labOrders: [],
  radiologyOrders: [],
  advice: '',
  followUpDate: '',
  vitals: { bloodPressure: '120/80', temperature: '98.6 F', pulse: '72 bpm', weight: '68 kg', height: '170 cm', spO2: '98%', respiratoryRate: '16 /min' },
  prescriptions: [{ medicineName: '', dosage: '500mg', frequency: '1-0-1', duration: '5 days', instructions: 'After food' }],
});

export default function ClinicalWorkbench() {
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' | 'notes'
  const [queue, setQueue] = useState([]);
  const [notes, setNotes] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [filterPatientId, setFilterPatientId] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [printNote, setPrintNote] = useState(null);
  const [form, setForm] = useState(createEmptyNote());

  const loadData = async () => {
    const [qRes, nRes, pRes, dRes] = await Promise.all([
      apiClient.get('/appointments/queue'),
      filterPatientId ? apiClient.get(`/clinicalnotes/patient/${filterPatientId}`) : apiClient.get('/clinicalnotes'),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setQueue(qRes.data);
    setNotes(nRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'notes' ? 'notes' : 'queue');
  }, [searchParams]);

  useEffect(() => {
    loadData();
  }, [filterPatientId]);

  const openConsultModal = (apt = null) => {
    if (apt) {
      setForm({
        ...createEmptyNote(),
        patientId: apt.patientId,
        doctorId: apt.doctorId,
        appointmentId: apt.id,
        chiefComplaint: apt.reason || '',
      });
    } else {
      setForm(createEmptyNote());
    }
    setShowModal(true);
  };

  const toggleOrder = (field, item) => {
    const current = form[field];
    const next = current.includes(item) ? current.filter((x) => x !== item) : [...current, item];
    setForm({ ...form, [field]: next });
  };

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
    const payload = {
      patientId: form.patientId,
      doctorId: form.doctorId,
      appointmentId: form.appointmentId,
      chiefComplaint: form.chiefComplaint,
      diagnosis: form.diagnosis,
      vitals: form.vitals,
      allergies: form.allergiesText ? form.allergiesText.split(',').map((s) => s.trim()).filter(Boolean) : [],
      activeProblems: form.activeProblemsText ? form.activeProblemsText.split(',').map((s) => s.trim()).filter(Boolean) : [],
      pastMedicalHistory: form.pastMedicalHistory,
      familyHistory: form.familyHistory,
      labOrders: form.labOrders,
      radiologyOrders: form.radiologyOrders,
      prescriptions: form.prescriptions.filter((p) => p.medicineName.trim()),
      advice: form.advice,
      followUpDate: form.followUpDate ? new Date(form.followUpDate).toISOString() : null,
    };

    const { data } = await apiClient.post('/clinicalnotes', payload);
    setShowModal(false);
    setPrintNote(data);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Doctor Workbench & Clinical EMR</h1>
        <button className="btn" onClick={() => openConsultModal(null)}>
          <Plus size={16} /> New Clinical Consultation
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`btn ${activeTab === 'queue' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('queue')}>
          <Users size={16} /> Today's OPD Queue ({queue.filter((q) => q.status !== 'Completed').length})
        </button>
        <button className={`btn ${activeTab === 'notes' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('notes')}>
          <FileText size={16} /> Patient EMR & Prescriptions ({notes.length})
        </button>
      </div>

      {/* TAB 1: DOCTOR'S TODAY QUEUE */}
      {activeTab === 'queue' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Visit Type</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {queue.length === 0 ? (
                <tr><td colSpan="7">No patients in today's OPD queue.</td></tr>
              ) : (
                queue.map((q) => (
                  <tr key={q.id}>
                    <td><strong>#{q.tokenNumber}</strong></td>
                    <td>{q.patientName} ({q.patientCode})</td>
                    <td>{q.doctorName}</td>
                    <td><span className="badge">{q.visitType}</span></td>
                    <td>{q.reason || '-'}</td>
                    <td><span className="badge badge-info">{q.status}</span></td>
                    <td>
                      {q.status !== 'Completed' && (
                        <button className="btn btn-sm" onClick={() => openConsultModal(q)}>
                          <Stethoscope size={14} /> Consult Patient
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: EMR HISTORY & PRESCRIPTIONS */}
      {activeTab === 'notes' && (
        <>
          <div className="card" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>Filter by Patient:</label>
            <select className="select" style={{ maxWidth: 320 }} value={filterPatientId} onChange={(e) => setFilterPatientId(e.target.value)}>
              <option value="">All Patients (Recent 30)</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {notes.length === 0 ? (
              <div className="card">No clinical consultations recorded yet.</div>
            ) : (
              notes.map((n) => (
                <div className="card" key={n.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' }}>
                    <div>
                      <strong>{n.patientName}</strong> • <span style={{ color: '#64748b' }}>{n.doctorName}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 13, color: '#64748b' }}>{new Date(n.visitDate).toLocaleString()}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => setPrintNote(n)}>
                        <Printer size={13} /> Print Rx
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 14, marginBottom: 6 }}>
                    <strong>Complaint:</strong> {n.chiefComplaint} | <strong>Diagnosis:</strong> {n.diagnosis}
                  </div>
                  <div style={{ fontSize: 13, color: '#475569', marginBottom: 8 }}>
                    BP: {n.vitals?.bloodPressure} • Temp: {n.vitals?.temperature} • Pulse: {n.vitals?.pulse} • SpO2: {n.vitals?.spO2 || '-'} • Weight: {n.vitals?.weight}
                  </div>
                  {(n.allergies?.length > 0 || n.labOrders?.length > 0 || n.radiologyOrders?.length > 0) && (
                    <div style={{ fontSize: 13, marginBottom: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {n.allergies?.length > 0 && <span className="badge badge-danger">Allergies: {n.allergies.join(', ')}</span>}
                      {n.labOrders?.length > 0 && <span className="badge badge-info">Labs: {n.labOrders.join(', ')}</span>}
                      {n.radiologyOrders?.length > 0 && <span className="badge badge-warning">Radiology: {n.radiologyOrders.join(', ')}</span>}
                    </div>
                  )}
                  {n.prescriptions?.length > 0 && (
                    <div style={{ background: '#f8fafc', padding: 10, borderRadius: 8, fontSize: 13 }}>
                      <strong>Rx (Prescriptions):</strong>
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
        </>
      )}

      {/* CONSULTATION MODAL */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 820 }}>
            <h3 style={{ marginTop: 0 }}>Doctor Consultation & Prescription</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient *</label>
                  <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                    <option value="">-- Select Patient --</option>
                    {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Doctor *</label>
                  <select className="select" value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} required>
                    <option value="">-- Select Doctor --</option>
                    {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group"><label>BP</label><input className="input" value={form.vitals.bloodPressure} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, bloodPressure: e.target.value } })} /></div>
                <div className="form-group"><label>Temp</label><input className="input" value={form.vitals.temperature} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, temperature: e.target.value } })} /></div>
                <div className="form-group"><label>Pulse</label><input className="input" value={form.vitals.pulse} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, pulse: e.target.value } })} /></div>
                <div className="form-group"><label>SpO2</label><input className="input" value={form.vitals.spO2} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, spO2: e.target.value } })} /></div>
                <div className="form-group"><label>Weight</label><input className="input" value={form.vitals.weight} onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, weight: e.target.value } })} /></div>
              </div>

              <div className="form-grid">
                <div className="form-group"><label>Chief Complaint *</label><input className="input" value={form.chiefComplaint} onChange={(e) => setForm({ ...form, chiefComplaint: e.target.value })} required /></div>
                <div className="form-group"><label>Diagnosis *</label><input className="input" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} required /></div>
              </div>

              <div className="form-grid">
                <div className="form-group"><label>Allergies (comma separated)</label><input className="input" placeholder="e.g., Penicillin, Sulfa" value={form.allergiesText} onChange={(e) => setForm({ ...form, allergiesText: e.target.value })} /></div>
                <div className="form-group"><label>Past Medical History</label><input className="input" placeholder="e.g., Diabetes, Hypertension" value={form.pastMedicalHistory} onChange={(e) => setForm({ ...form, pastMedicalHistory: e.target.value })} /></div>
                <div className="form-group"><label>Family History</label><input className="input" value={form.familyHistory} onChange={(e) => setForm({ ...form, familyHistory: e.target.value })} /></div>
              </div>

              <div className="form-grid">
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Lab Orders</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                    {LAB_OPTIONS.map((item) => (
                      <label key={item} style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input type="checkbox" checked={form.labOrders.includes(item)} onChange={() => toggleOrder('labOrders', item)} />
                        {item}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Radiology Orders</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                    {RAD_OPTIONS.map((item) => (
                      <label key={item} style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center' }}>
                        <input type="checkbox" checked={form.radiologyOrders.includes(item)} onChange={() => toggleOrder('radiologyOrders', item)} />
                        {item}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>Prescriptions (Rx)</label>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addMedicine}>+ Add Medicine</button>
                </div>
                {form.prescriptions.map((rx, idx) => (
                  <div key={idx} className="form-grid" style={{ marginBottom: 8 }}>
                    <input className="input" placeholder="Medicine Name" value={rx.medicineName} onChange={(e) => updateMedicine(idx, 'medicineName', e.target.value)} />
                    <input className="input" placeholder="Dosage" value={rx.dosage} onChange={(e) => updateMedicine(idx, 'dosage', e.target.value)} />
                    <input className="input" placeholder="Freq (1-0-1)" value={rx.frequency} onChange={(e) => updateMedicine(idx, 'frequency', e.target.value)} />
                    <input className="input" placeholder="Duration" value={rx.duration} onChange={(e) => updateMedicine(idx, 'duration', e.target.value)} />
                  </div>
                ))}
              </div>

              <div className="form-grid">
                <div className="form-group"><label>Doctor Advice</label><input className="input" value={form.advice} onChange={(e) => setForm({ ...form, advice: e.target.value })} /></div>
                <div className="form-group"><label>Follow-up Date</label><input className="input" type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} /></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save & Print Rx</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE PRESCRIPTION (Rx) */}
      {printNote && (
        <div className="modal-backdrop">
          <div className="modal">
            <div style={{ border: '1px solid #cbd5e1', padding: 22, borderRadius: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #0f766e', paddingBottom: 10, marginBottom: 14 }}>
                <div>
                  <h2 style={{ margin: 0, color: '#0f766e' }}>HMEMR GENERAL HOSPITAL</h2>
                  <div style={{ fontSize: 13, color: '#64748b' }}>Outpatient Clinical Prescription (Rx)</div>
                </div>
                <div style={{ textAlign: 'right', fontSize: 13 }}>
                  <div><strong>Date:</strong> {new Date(printNote.visitDate).toLocaleDateString()}</div>
                  <div><strong>Doctor:</strong> {printNote.doctorName}</div>
                </div>
              </div>

              <div style={{ fontSize: 14, marginBottom: 10 }}>
                <strong>Patient:</strong> {printNote.patientName} | <strong>Diagnosis:</strong> {printNote.diagnosis}
              </div>
              <div style={{ fontSize: 13, color: '#475569', marginBottom: 14 }}>
                Vitals: BP {printNote.vitals?.bloodPressure} • Temp {printNote.vitals?.temperature} • Pulse {printNote.vitals?.pulse} • SpO2 {printNote.vitals?.spO2}
              </div>

              <h4 style={{ margin: '0 0 8px' }}>Rx</h4>
              <table style={{ marginBottom: 14 }}>
                <thead>
                  <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr>
                </thead>
                <tbody>
                  {printNote.prescriptions?.map((rx, i) => (
                    <tr key={i}>
                      <td><strong>{rx.medicineName}</strong></td>
                      <td>{rx.dosage}</td>
                      <td>{rx.frequency}</td>
                      <td>{rx.duration}</td>
                      <td>{rx.instructions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {printNote.labOrders?.length > 0 && (
                <div style={{ fontSize: 13, marginBottom: 6 }}><strong>Lab Tests Advised:</strong> {printNote.labOrders.join(', ')}</div>
              )}
              {printNote.advice && (
                <div style={{ fontSize: 13, marginBottom: 6 }}><strong>Advice:</strong> {printNote.advice}</div>
              )}
              {printNote.followUpDate && (
                <div style={{ fontSize: 13 }}><strong>Follow-up:</strong> {new Date(printNote.followUpDate).toLocaleDateString()}</div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPrintNote(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}>
                <Printer size={15} /> Print Prescription
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
