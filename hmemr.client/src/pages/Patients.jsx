import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import apiClient from '../api/apiClient';

const emptyForm = {
  firstName: '',
  lastName: '',
  gender: 'Male',
  age: 30,
  phone: '',
  email: '',
  bloodGroup: 'O+',
  address: '',
  emergencyContactName: '',
  emergencyContactPhone: '',
};

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const loadPatients = async (q = '') => {
    const { data } = await apiClient.get('/patients', { params: q ? { search: q } : {} });
    setPatients(data);
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/patients', { ...form, age: Number(form.age) });
    setForm(emptyForm);
    setShowModal(false);
    loadPatients(search);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Patient Registration & Directory</h1>
        <button className="btn" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Register Patient
        </button>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <input
          className="input"
          placeholder="Search by name, UHID (PAT-...), or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-secondary" onClick={() => loadPatients(search)}>
          <Search size={16} /> Search
        </button>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>UHID</th>
              <th>Patient Name</th>
              <th>Gender / Age</th>
              <th>Phone</th>
              <th>Blood Group</th>
              <th>Address</th>
            </tr>
          </thead>
          <tbody>
            {patients.length === 0 ? (
              <tr><td colSpan="6">No patients found.</td></tr>
            ) : (
              patients.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.patientCode}</strong></td>
                  <td>{p.firstName} {p.lastName}</td>
                  <td>{p.gender} / {p.age} yrs</td>
                  <td>{p.phone}</td>
                  <td><span className="badge">{p.bloodGroup || '-'}</span></td>
                  <td>{p.address}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Register New Patient</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>First Name</label>
                  <input className="input" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input className="input" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select className="select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input className="input" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Blood Group</label>
                  <select className="select" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Address</label>
                <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
