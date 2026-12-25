import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';
import { useAuth } from '../shared/AuthContext';

export default function Doctors() {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    departmentId: '',
    specialization: '',
    qualification: 'MBBS, MD',
    consultationFee: 500,
    phone: '',
    email: '',
  });

  const loadData = async () => {
    const [dRes, deptRes] = await Promise.all([
      apiClient.get('/doctors'),
      apiClient.get('/doctors/departments'),
    ]);
    setDoctors(dRes.data);
    setDepartments(deptRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/doctors', { ...form, consultationFee: Number(form.consultationFee) });
    setShowModal(false);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Doctors & Departments</h1>
        {user?.role === 'Admin' && (
          <button className="btn" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Doctor
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <h3 style={{ marginTop: 0 }}>Departments</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {departments.map((dept) => (
            <span key={dept.id} className="badge badge-info" style={{ padding: '6px 12px', fontSize: 13 }}>
              {dept.name} ({dept.code})
            </span>
          ))}
        </div>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Doctor Name</th>
              <th>Department</th>
              <th>Specialization</th>
              <th>Qualification</th>
              <th>OPD Fee</th>
              <th>Timing</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.id}>
                <td><strong>{d.fullName}</strong></td>
                <td>{d.departmentName}</td>
                <td>{d.specialization}</td>
                <td>{d.qualification}</td>
                <td>₹{d.consultationFee}</td>
                <td>{d.availableDays} ({d.opdTiming})</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Add Doctor</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Full Name</label>
                <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Department</label>
                  <select className="select" value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} required>
                    <option value="">-- Select --</option>
                    {departments.map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Specialization</label>
                  <input className="input" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Qualification</label>
                  <input className="input" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Consultation Fee (₹)</label>
                  <input className="input" type="number" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Doctor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
