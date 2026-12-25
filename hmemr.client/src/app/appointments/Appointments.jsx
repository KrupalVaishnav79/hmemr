import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientId: '',
    doctorId: '',
    appointmentDate: new Date().toISOString().split('T')[0],
    timeSlot: '10:00 AM',
    reason: '',
  });

  const loadData = async () => {
    const [aRes, pRes, dRes] = await Promise.all([
      apiClient.get('/appointments'),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setAppointments(aRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/appointments', form);
    setShowModal(false);
    loadData();
  };

  const updateStatus = async (id, status) => {
    await apiClient.patch(`/appointments/${id}/status`, { status });
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Appointments & OPD Queue</h1>
        <button className="btn" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Book Appointment
        </button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Token</th>
              <th>Code</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date & Slot</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr><td colSpan="8">No appointments booked yet.</td></tr>
            ) : (
              appointments.map((a) => (
                <tr key={a.id}>
                  <td><strong>#{a.tokenNumber}</strong></td>
                  <td>{a.appointmentCode}</td>
                  <td>{a.patientName}</td>
                  <td>{a.doctorName}</td>
                  <td>{new Date(a.appointmentDate).toLocaleDateString()} • {a.timeSlot}</td>
                  <td>{a.reason}</td>
                  <td><span className="badge badge-info">{a.status}</span></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    {a.status === 'Scheduled' && (
                      <button className="btn btn-sm" onClick={() => updateStatus(a.id, 'CheckedIn')}>Check In</button>
                    )}
                    {a.status !== 'Completed' && a.status !== 'Cancelled' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(a.id, 'Completed')}>Complete</button>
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
            <h3 style={{ marginTop: 0 }}>Book OPD Appointment</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient</label>
                <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Doctor</label>
                <select className="select" value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })} required>
                  <option value="">-- Select Doctor --</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>{d.fullName} ({d.departmentName})</option>
                  ))}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Date</label>
                  <input className="input" type="date" value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Time Slot</label>
                  <input className="input" value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Reason / Chief Complaint</label>
                <input className="input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Book Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
