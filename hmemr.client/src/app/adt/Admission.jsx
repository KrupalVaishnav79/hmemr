import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRightLeft, BedDouble, ClipboardList, Plus, Printer, UserPlus } from 'lucide-react';
import apiClient from '../shared/apiClient';
import { useAuth } from '../shared/AuthContext';

export default function Admission() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('admissions'); // 'admissions' | 'beds'
  const [admissions, setAdmissions] = useState([]);
  const [beds, setBeds] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [admitForm, setAdmitForm] = useState({ patientId: '', doctorId: '', bedId: '', admissionReason: '' });

  const [showBedModal, setShowBedModal] = useState(false);
  const [bedForm, setBedForm] = useState({ wardName: 'General Ward', bedCode: '', dailyRate: 1200 });

  const [transferModal, setTransferModal] = useState(null);
  const [newBedId, setNewBedId] = useState('');

  const [nursingModal, setNursingModal] = useState(null);
  const [nursingForm, setNursingForm] = useState({ vitals: 'BP 120/80, Pulse 76', note: '' });

  const [dischargeModal, setDischargeModal] = useState(null);
  const [dischargeForm, setDischargeForm] = useState({
    finalDiagnosis: '',
    treatmentGiven: '',
    conditionAtDischarge: 'Stable',
    dischargeMedications: '',
    followUpInstructions: '',
  });

  const [printDischarge, setPrintDischarge] = useState(null);

  const loadData = async () => {
    const [aRes, bRes, pRes, dRes] = await Promise.all([
      apiClient.get('/admission'),
      apiClient.get('/admission/beds'),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setAdmissions(aRes.data);
    setBeds(bRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'beds' ? 'beds' : 'admissions');
  }, [searchParams]);

  useEffect(() => {
    loadData();
  }, []);

  const handleAdmit = async (e) => {
    e.preventDefault();
    await apiClient.post('/admission/admit', admitForm);
    setShowAdmitModal(false);
    setAdmitForm({ patientId: '', doctorId: '', bedId: '', admissionReason: '' });
    loadData();
  };

  const handleAddBed = async (e) => {
    e.preventDefault();
    await apiClient.post('/admission/beds', { ...bedForm, dailyRate: Number(bedForm.dailyRate) });
    setShowBedModal(false);
    setBedForm({ wardName: 'General Ward', bedCode: '', dailyRate: 1200 });
    loadData();
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    await apiClient.post(`/admission/${transferModal.id}/transfer`, { newBedId });
    setTransferModal(null);
    loadData();
  };

  const handleAddNursing = async (e) => {
    e.preventDefault();
    await apiClient.post(`/admission/${nursingModal.id}/nursing-note`, nursingForm);
    setNursingModal(null);
    setNursingForm({ vitals: 'BP 120/80, Pulse 76', note: '' });
    loadData();
  };

  const handleDischarge = async (e) => {
    e.preventDefault();
    const { data } = await apiClient.post(`/admission/${dischargeModal.id}/discharge`, dischargeForm);
    setDischargeModal(null);
    setPrintDischarge(data);
    loadData();
  };

  const availableBeds = beds.filter((b) => !b.isOccupied);

  return (
    <div>
      <div className="page-header">
        <h1>ADT / IPD & Nursing</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={() => setShowAdmitModal(true)}>
            <UserPlus size={16} /> Admit Patient
          </button>
          {user?.role === 'Admin' && (
            <button className="btn btn-secondary" onClick={() => setShowBedModal(true)}>
              <Plus size={16} /> Add Bed
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className={`btn ${activeTab === 'admissions' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('admissions')}>
          <ClipboardList size={16} /> Admissions ({admissions.filter((a) => a.status === 'Admitted').length} Active)
        </button>
        <button className={`btn ${activeTab === 'beds' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('beds')}>
          <BedDouble size={16} /> Ward & Bed Board ({availableBeds.length}/{beds.length} Free)
        </button>
      </div>

      {/* TAB 1: ADMISSIONS */}
      {activeTab === 'admissions' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>IPD #</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Ward / Bed</th>
                <th>Admitted On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admissions.length === 0 ? (
                <tr><td colSpan="7">No IPD admissions yet.</td></tr>
              ) : (
                admissions.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.admissionNumber}</strong></td>
                    <td>{a.patientName} ({a.patientCode})</td>
                    <td>{a.doctorName}</td>
                    <td>{a.wardName} • <strong>{a.BedCode || a.bedCode}</strong> (₹{a.dailyBedRate}/day)</td>
                    <td>{new Date(a.admissionDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge ${a.status === 'Admitted' ? 'badge-warning' : 'badge-success'}`}>
                        {a.status}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {a.status === 'Admitted' && (
                        <>
                          <button className="btn btn-secondary btn-sm" onClick={() => { setTransferModal(a); setNewBedId(''); }}>
                            <ArrowRightLeft size={13} /> Transfer
                          </button>
                          <button className="btn btn-secondary btn-sm" onClick={() => setNursingModal(a)}>
                            Nursing ({a.nursingNotes?.length || 0})
                          </button>
                          <button className="btn btn-sm" onClick={() => setDischargeModal(a)}>Discharge</button>
                        </>
                      )}
                      {a.status === 'Discharged' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => setPrintDischarge(a)}>
                          <Printer size={13} /> Discharge Summary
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

      {/* TAB 2: WARD & BED BOARD */}
      {activeTab === 'beds' && (
        <div className="grid-cards">
          {beds.map((b) => (
            <div className="card" key={b.id} style={{ borderLeft: `4px solid ${b.isOccupied ? '#dc2626' : '#16a34a'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{b.bedCode}</strong>
                <span className={`badge ${b.isOccupied ? 'badge-danger' : 'badge-success'}`}>
                  {b.isOccupied ? 'Occupied' : 'Available'}
                </span>
              </div>
              <div style={{ fontSize: 14, marginTop: 6 }}>{b.wardName}</div>
              <div style={{ fontSize: 13, color: '#64748b' }}>₹{b.dailyRate} / day</div>
            </div>
          ))}
        </div>
      )}

      {/* ADMIT PATIENT MODAL */}
      {showAdmitModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Admit Patient (IPD)</h3>
            <form onSubmit={handleAdmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={admitForm.patientId} onChange={(e) => setAdmitForm({ ...admitForm, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Admitting Doctor *</label>
                <select className="select" value={admitForm.doctorId} onChange={(e) => setAdmitForm({ ...admitForm, doctorId: e.target.value })} required>
                  <option value="">-- Select Doctor --</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Assign Available Bed *</label>
                <select className="select" value={admitForm.bedId} onChange={(e) => setAdmitForm({ ...admitForm, bedId: e.target.value })} required>
                  <option value="">-- Select Bed --</option>
                  {availableBeds.map((b) => <option key={b.id} value={b.id}>{b.wardName} - {b.bedCode} (₹{b.dailyRate}/day)</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Admission Reason / Provisional Diagnosis *</label>
                <input className="input" value={admitForm.admissionReason} onChange={(e) => setAdmitForm({ ...admitForm, admissionReason: e.target.value })} required />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdmitModal(false)}>Cancel</button>
                <button type="submit" className="btn">Admit Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD BED MODAL */}
      {showBedModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Add Ward Bed</h3>
            <form onSubmit={handleAddBed} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Ward Name</label>
                <select className="select" value={bedForm.wardName} onChange={(e) => setBedForm({ ...bedForm, wardName: e.target.value })}>
                  {['General Ward', 'Semi-Private', 'Private Room', 'ICU', 'NICU'].map((w) => <option key={w}>{w}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group"><label>Bed Code *</label><input className="input" placeholder="e.g., GEN-03" value={bedForm.bedCode} onChange={(e) => setBedForm({ ...bedForm, bedCode: e.target.value })} required /></div>
                <div className="form-group"><label>Daily Rate (₹)</label><input className="input" type="number" value={bedForm.dailyRate} onChange={(e) => setBedForm({ ...bedForm, dailyRate: e.target.value })} required /></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBedModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Bed</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TRANSFER BED MODAL */}
      {transferModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Transfer Bed — {transferModal.patientName}</h3>
            <form onSubmit={handleTransfer} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 13, color: '#64748b' }}>Current Bed: {transferModal.wardName} ({transferModal.bedCode})</div>
              <div className="form-group">
                <label>New Available Bed *</label>
                <select className="select" value={newBedId} onChange={(e) => setNewBedId(e.target.value)} required>
                  <option value="">-- Select Bed --</option>
                  {availableBeds.map((b) => <option key={b.id} value={b.id}>{b.wardName} - {b.bedCode} (₹{b.dailyRate}/day)</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setTransferModal(null)}>Cancel</button>
                <button type="submit" className="btn">Confirm Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NURSING NOTES MODAL */}
      {nursingModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Nursing Notes — {nursingModal.patientName}</h3>
            {nursingModal.nursingNotes?.length > 0 && (
              <div style={{ maxHeight: 160, overflowY: 'auto', marginBottom: 12, background: '#f8fafc', padding: 10, borderRadius: 8 }}>
                {nursingModal.nursingNotes.map((n, i) => (
                  <div key={i} style={{ fontSize: 13, marginBottom: 6, borderBottom: '1px solid #e2e8f0', paddingBottom: 4 }}>
                    <strong>{n.nurseName}</strong> ({new Date(n.recordedAt).toLocaleString()}) — {n.vitals}<br />
                    {n.note}
                  </div>
                ))}
              </div>
            )}
            <form onSubmit={handleAddNursing} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group"><label>Vitals</label><input className="input" value={nursingForm.vitals} onChange={(e) => setNursingForm({ ...nursingForm, vitals: e.target.value })} /></div>
              <div className="form-group"><label>Nursing Note / Observation *</label><textarea className="textarea" rows="3" value={nursingForm.note} onChange={(e) => setNursingForm({ ...nursingForm, note: e.target.value })} required /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setNursingModal(null)}>Close</button>
                <button type="submit" className="btn">Add Note</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DISCHARGE MODAL */}
      {dischargeModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Discharge Patient — {dischargeModal.patientName}</h3>
            <form onSubmit={handleDischarge} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group"><label>Final Diagnosis *</label><input className="input" value={dischargeForm.finalDiagnosis} onChange={(e) => setDischargeForm({ ...dischargeForm, finalDiagnosis: e.target.value })} required /></div>
              <div className="form-group"><label>Treatment Given *</label><textarea className="textarea" rows="3" value={dischargeForm.treatmentGiven} onChange={(e) => setDischargeForm({ ...dischargeForm, treatmentGiven: e.target.value })} required /></div>
              <div className="form-group">
                <label>Condition at Discharge</label>
                <select className="select" value={dischargeForm.conditionAtDischarge} onChange={(e) => setDischargeForm({ ...dischargeForm, conditionAtDischarge: e.target.value })}>
                  <option>Stable</option><option>Improved</option><option>Referred</option><option>LAMA</option>
                </select>
              </div>
              <div className="form-group"><label>Discharge Medications</label><textarea className="textarea" rows="2" value={dischargeForm.dischargeMedications} onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeMedications: e.target.value })} /></div>
              <div className="form-group"><label>Follow-up Instructions</label><input className="input" value={dischargeForm.followUpInstructions} onChange={(e) => setDischargeForm({ ...dischargeForm, followUpInstructions: e.target.value })} /></div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setDischargeModal(null)}>Cancel</button>
                <button type="submit" className="btn">Complete Discharge & Print</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINT DISCHARGE SUMMARY */}
      {printDischarge && (
        <div className="modal-backdrop">
          <div className="modal">
            <div style={{ border: '1px solid #cbd5e1', padding: 20, borderRadius: 10 }}>
              <div style={{ borderBottom: '2px solid #0f766e', paddingBottom: 8, marginBottom: 12 }}>
                <h2 style={{ margin: 0, color: '#0f766e' }}>DISCHARGE SUMMARY</h2>
                <div style={{ fontSize: 13, color: '#64748b' }}>{printDischarge.admissionNumber} • {printDischarge.wardName} ({printDischarge.bedCode})</div>
              </div>
              <div style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div><strong>Patient:</strong> {printDischarge.patientName} ({printDischarge.patientCode})</div>
                <div><strong>Doctor:</strong> {printDischarge.doctorName}</div>
                <div><strong>Admitted:</strong> {new Date(printDischarge.admissionDate).toLocaleDateString()} | <strong>Discharged:</strong> {printDischarge.dischargeDate ? new Date(printDischarge.dischargeDate).toLocaleDateString() : '-'}</div>
                <hr />
                <div><strong>Final Diagnosis:</strong> {printDischarge.dischargeSummary?.finalDiagnosis}</div>
                <div><strong>Treatment Given:</strong> {printDischarge.dischargeSummary?.treatmentGiven}</div>
                <div><strong>Condition at Discharge:</strong> {printDischarge.dischargeSummary?.conditionAtDischarge}</div>
                <div><strong>Discharge Medications:</strong> {printDischarge.dischargeSummary?.dischargeMedications}</div>
                <div><strong>Follow-up:</strong> {printDischarge.dischargeSummary?.followUpInstructions}</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPrintDischarge(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}><Printer size={15} /> Print</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
