import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Plus, Printer, Users } from 'lucide-react';
import apiClient from '../shared/apiClient';

const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '04:00 PM',
  '04:30 PM', '05:00 PM', '05:30 PM', '06:00 PM',
];

const createEmptyBooking = () => ({
  patientId: '',
  departmentId: '',
  doctorId: '',
  appointmentDate: new Date().toISOString().split('T')[0],
  timeSlot: '10:00 AM',
  visitType: 'New Visit',
  priority: 'Normal',
  consultationFee: 0,
  paymentStatus: 'Paid',
  paymentMode: 'Cash',
  reason: '',
  referredBy: '',
});

export default function Appointments() {
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'queue'
  const [appointments, setAppointments] = useState([]);
  const [queueList, setQueueList] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [filterDate, setFilterDate] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [printTicket, setPrintTicket] = useState(null);
  const [form, setForm] = useState(createEmptyBooking());

  const loadMasterData = async () => {
    const [pRes, dRes, deptRes] = await Promise.all([
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
      apiClient.get('/doctors/departments'),
    ]);
    setPatients(pRes.data);
    setDoctors(dRes.data);
    setDepartments(deptRes.data);
  };

  const loadAppointments = async () => {
    const params = {};
    if (filterDate) params.date = filterDate;
    if (filterDoctor) params.doctorId = filterDoctor;
    if (filterStatus) params.status = filterStatus;
    const { data } = await apiClient.get('/appointments', { params });
    setAppointments(data);
  };

  const loadQueue = async () => {
    const params = filterDoctor ? { doctorId: filterDoctor } : {};
    const { data } = await apiClient.get('/appointments/queue', { params });
    setQueueList(data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    setActiveTab(tab === 'queue' ? 'queue' : 'list');
  }, [searchParams]);

  useEffect(() => {
    loadMasterData();
  }, []);

  useEffect(() => {
    loadAppointments();
    loadQueue();
  }, [filterDate, filterDoctor, filterStatus]);

  const handleDoctorChange = (doctorId) => {
    const doc = doctors.find((d) => d.id === doctorId);
    setForm({
      ...form,
      doctorId,
      consultationFee: form.visitType === 'Follow-up' ? 0 : (doc?.consultationFee ?? 0),
    });
  };

  const handleVisitTypeChange = (visitType) => {
    const doc = doctors.find((d) => d.id === form.doctorId);
    setForm({
      ...form,
      visitType,
      consultationFee: visitType === 'Follow-up' ? 0 : (doc?.consultationFee ?? form.consultationFee),
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const { data } = await apiClient.post('/appointments', {
      ...form,
      consultationFee: Number(form.consultationFee) || 0,
    });
    setShowModal(false);
    setForm(createEmptyBooking());
    setPrintTicket(data);
    loadAppointments();
    loadQueue();
  };

  const updateStatus = async (id, status) => {
    await apiClient.patch(`/appointments/${id}/status`, { status });
    loadAppointments();
    loadQueue();
  };

  const filteredDoctors = form.departmentId
    ? doctors.filter((d) => d.departmentId === form.departmentId)
    : doctors;

  const statusBadge = (status) => {
    if (status === 'Completed') return 'badge-success';
    if (status === 'InConsultation') return 'badge-warning';
    if (status === 'Cancelled') return 'badge-danger';
    return 'badge-info';
  };

  return (
    <div>
      <div className="page-header">
        <h1>Appointments & OPD Visit</h1>
        <button className="btn" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Book OPD Visit / Appointment
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button
          className={`btn ${activeTab === 'list' ? '' : 'btn-secondary'}`}
          onClick={() => setActiveTab('list')}
        >
          <Calendar size={16} /> Appointments List
        </button>
        <button
          className={`btn ${activeTab === 'queue' ? '' : 'btn-secondary'}`}
          onClick={() => setActiveTab('queue')}
        >
          <Users size={16} /> Live OPD Queue ({queueList.length})
        </button>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="form-grid">
          {activeTab === 'list' && (
            <div className="form-group">
              <label>Filter by Date</label>
              <input className="input" type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
            </div>
          )}
          <div className="form-group">
            <label>Filter by Doctor</label>
            <select className="select" value={filterDoctor} onChange={(e) => setFilterDoctor(e.target.value)}>
              <option value="">All Doctors</option>
              {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
            </select>
          </div>
          {activeTab === 'list' && (
            <div className="form-group">
              <label>Filter by Status</label>
              <select className="select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="">All Statuses</option>
                {['Scheduled', 'CheckedIn', 'InConsultation', 'Completed', 'Cancelled'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: APPOINTMENTS TABLE */}
      {activeTab === 'list' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Visit Code</th>
                <th>Patient</th>
                <th>Doctor / Dept</th>
                <th>Visit Type</th>
                <th>Date & Slot</th>
                <th>Fee / Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr><td colSpan="9">No appointments found.</td></tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a.id}>
                    <td><strong>#{a.tokenNumber}</strong></td>
                    <td>{a.appointmentCode}</td>
                    <td>
                      <div><strong>{a.patientName}</strong></div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{a.patientCode} • {a.patientPhone}</div>
                    </td>
                    <td>
                      <div>{a.doctorName}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{a.departmentName}</div>
                    </td>
                    <td>
                      <span className="badge">{a.visitType}</span>
                      {a.priority !== 'Normal' && <span className="badge badge-danger" style={{ marginLeft: 4 }}>{a.priority}</span>}
                    </td>
                    <td>{new Date(a.appointmentDate).toLocaleDateString()} • {a.timeSlot}</td>
                    <td>
                      <div>₹{a.consultationFee}</div>
                      <span className={`badge ${a.paymentStatus === 'Paid' ? 'badge-success' : 'badge-warning'}`}>
                        {a.paymentStatus}
                      </span>
                    </td>
                    <td><span className={`badge ${statusBadge(a.status)}`}>{a.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {a.status === 'Scheduled' && (
                          <button className="btn btn-sm" onClick={() => updateStatus(a.id, 'CheckedIn')}>Check In</button>
                        )}
                        {a.status === 'CheckedIn' && (
                          <button className="btn btn-sm" onClick={() => updateStatus(a.id, 'InConsultation')}>Start Consult</button>
                        )}
                        {(a.status === 'CheckedIn' || a.status === 'InConsultation') && (
                          <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(a.id, 'Completed')}>Complete</button>
                        )}
                        <button className="btn btn-secondary btn-sm" onClick={() => setPrintTicket(a)} title="Print OPD Ticket">
                          <Printer size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: LIVE OPD QUEUE */}
      {activeTab === 'queue' && (
        <div className="grid-cards">
          {['InConsultation', 'CheckedIn', 'Scheduled', 'Completed'].map((stage) => {
            const items = queueList.filter((q) => q.status === stage);
            return (
              <div className="card" key={stage}>
                <h3 style={{ marginTop: 0, display: 'flex', justifyContent: 'space-between' }}>
                  <span>{stage}</span>
                  <span className="badge">{items.length}</span>
                </h3>
                {items.length === 0 ? (
                  <div style={{ fontSize: 13, color: '#64748b' }}>No patients in {stage}.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {items.map((item) => (
                      <div key={item.id} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>Token #{item.tokenNumber}</strong>
                          <span className="badge">{item.timeSlot}</span>
                        </div>
                        <div style={{ fontWeight: 600, marginTop: 4 }}>{item.patientName}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{item.doctorName} • {item.visitType}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* BOOK OPD VISIT MODAL */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Book OPD Visit / Appointment</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName} ({p.phoneNumber})</option>
                  ))}
                </select>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Visit Type</label>
                  <select className="select" value={form.visitType} onChange={(e) => handleVisitTypeChange(e.target.value)}>
                    <option>New Visit</option>
                    <option>Follow-up</option>
                    <option>Emergency</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option>Normal</option>
                    <option>Urgent</option>
                    <option>VIP</option>
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Department</label>
                  <select className="select" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value, doctorId: '' })}>
                    <option value="">All Departments</option>
                    {departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Doctor *</label>
                  <select className="select" value={form.doctorId} onChange={(e) => handleDoctorChange(e.target.value)} required>
                    <option value="">-- Select Doctor --</option>
                    {filteredDoctors.map((d) => (
                      <option key={d.id} value={d.id}>{d.fullName} (₹{d.consultationFee})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Date *</label>
                  <input className="input" type="date" value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Time Slot *</label>
                  <select className="select" value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}>
                    {TIME_SLOTS.map((slot) => <option key={slot}>{slot}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Consultation Fee (₹)</label>
                  <input className="input" type="number" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Payment Status</label>
                  <select className="select" value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}>
                    <option value="Paid">Paid (Auto-Create OPD Bill)</option>
                    <option value="Unpaid">Unpaid</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Payment Mode</label>
                  <select className="select" value={form.paymentMode} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}>
                    <option>Cash</option>
                    <option>UPI</option>
                    <option>Card</option>
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Reason / Chief Complaint</label>
                  <input className="input" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Referred By</label>
                  <input className="input" value={form.referredBy} onChange={(e) => setForm({ ...form, referredBy: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Confirm & Generate Token</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE OPD TICKET MODAL */}
      {printTicket && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 420 }}>
            <div style={{ border: '1px dashed #94a3b8', padding: 18, borderRadius: 10 }}>
              <div style={{ textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 10, marginBottom: 12 }}>
                <h2 style={{ margin: 0 }}>HMEMR OPD TICKET</h2>
                <div style={{ fontSize: 13, color: '#64748b' }}>{printTicket.appointmentCode}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#0f766e', marginTop: 6 }}>
                  TOKEN #{printTicket.tokenNumber}
                </div>
              </div>
              <div style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div><strong>Patient:</strong> {printTicket.patientName} ({printTicket.patientCode})</div>
                <div><strong>Doctor:</strong> {printTicket.doctorName} ({printTicket.departmentName})</div>
                <div><strong>Visit Type:</strong> {printTicket.visitType} ({printTicket.priority})</div>
                <div><strong>Date & Slot:</strong> {new Date(printTicket.appointmentDate).toLocaleDateString()} • {printTicket.timeSlot}</div>
                <div><strong>OPD Fee:</strong> ₹{printTicket.consultationFee} ({printTicket.paymentStatus})</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPrintTicket(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}>
                <Printer size={15} /> Print Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
