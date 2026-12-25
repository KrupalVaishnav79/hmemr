import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import apiClient from '../shared/apiClient';

const SETTINGS_TABS = [
  { id: 'EditCoreCFG', label: 'Core CFG' },
  { id: 'DepartmentsManage', label: 'Departments' },
  { id: 'EmployeeManage', label: 'Employees / Doctors' },
  { id: 'ADTManage', label: 'ADT (Wards & Beds)' },
  { id: 'BillingManage', label: 'Billing Items' },
  { id: 'RadiologyManage', label: 'Radiology Items' },
  { id: 'SecurityManage', label: 'Security (Users)' },
  { id: 'TaxManage', label: 'Tax / GST' },
  { id: 'ClinicalManage', label: 'Clinical / Reactions', masterCat: 'ClinicalReaction', cols: ['Code', 'Reaction / Allergy', 'Type', 'Severity / Notes'] },
  { id: 'GeolocationManage', label: 'Geolocation', masterCat: 'Geolocation', cols: ['Code', 'City / District', 'State / Country', 'Postal Code'] },
  { id: 'ExtReferral', label: 'Ext. Referral', masterCat: 'ExtReferral', cols: ['Code', 'Doctor / Hospital', 'Specialty', 'Phone / Contact'] },
  { id: 'Banks', label: 'Banks', masterCat: 'Bank', cols: ['Bank Code', 'Bank Name', 'IFSC / Branch', 'Account / Notes'] },
  { id: 'PaymentModeSettings', label: 'Payment Modes', masterCat: 'PaymentMode', cols: ['Code', 'Mode Name', 'Type', 'Description'] },
  { id: 'PriceCategory', label: 'Price Category', masterCat: 'PriceCategory', cols: ['Code', 'Category Name', 'Discount / Rule', 'Notes'] },
  { id: 'Printers', label: 'Printers & Export', masterCat: 'Printer', cols: ['Code', 'Printer Name', 'Size / Format', 'Location'] },
  { id: 'DynamicTemplates', label: 'Dynamic Templates', masterCat: 'DynamicTemplate', cols: ['Code', 'Template Name', 'Module', 'Layout / Sections'] },
];

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('EditCoreCFG');

  // Core & Tax
  const [core, setCore] = useState(null);
  const [savedMsg, setSavedMsg] = useState('');

  // Existing modules
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [beds, setBeds] = useState([]);
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);
  const [masters, setMasters] = useState([]);

  // Quick Add Forms
  const [deptForm, setDeptForm] = useState({ name: '', code: '', description: '' });
  const [bedForm, setBedForm] = useState({ wardName: 'General Ward', bedCode: '', dailyRate: 1200 });
  const [srvForm, setSrvForm] = useState({ serviceName: '', category: 'Lab', price: 300 });
  const [masterForm, setMasterForm] = useState({ code: '', name: '', subValue: '', extraInfo: '' });

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && SETTINGS_TABS.some((t) => t.id === tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const loadAll = async () => {
    const [cRes, deptRes, docRes, bedRes, srvRes, usrRes, mstRes] = await Promise.all([
      apiClient.get('/settings/core'),
      apiClient.get('/doctors/departments'),
      apiClient.get('/doctors'),
      apiClient.get('/admission/beds'),
      apiClient.get('/billing/services'),
      apiClient.get('/users'),
      apiClient.get('/settings/masters'),
    ]);
    setCore(cRes.data);
    setDepartments(deptRes.data);
    setDoctors(docRes.data);
    setBeds(bedRes.data);
    setServices(srvRes.data);
    setUsers(usrRes.data);
    setMasters(mstRes.data);
  };

  useEffect(() => { loadAll(); }, []);

  const selectTab = (id) => {
    setActiveTab(id);
    setSearchParams({ tab: id });
  };

  const saveCore = async (e) => {
    e.preventDefault();
    await apiClient.put('/settings/core', { ...core, taxRatePercent: Number(core.taxRatePercent) });
    setSavedMsg('Settings saved successfully!');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const addDepartment = async (e) => {
    e.preventDefault();
    await apiClient.post('/doctors/departments', deptForm);
    setDeptForm({ name: '', code: '', description: '' });
    loadAll();
  };

  const addBed = async (e) => {
    e.preventDefault();
    await apiClient.post('/admission/beds', { ...bedForm, dailyRate: Number(bedForm.dailyRate) });
    setBedForm({ wardName: 'General Ward', bedCode: '', dailyRate: 1200 });
    loadAll();
  };

  const addService = async (e) => {
    e.preventDefault();
    await apiClient.post('/billing/services', { ...srvForm, price: Number(srvForm.price) });
    setSrvForm({ serviceName: '', category: 'Lab', price: 300 });
    loadAll();
  };

  const currentTabMeta = SETTINGS_TABS.find((t) => t.id === activeTab);

  const addMaster = async (e) => {
    e.preventDefault();
    await apiClient.post('/settings/masters', { ...masterForm, category: currentTabMeta.masterCat });
    setMasterForm({ code: '', name: '', subValue: '', extraInfo: '' });
    loadAll();
  };

  const deleteMaster = async (id) => {
    await apiClient.delete(`/settings/masters/${id}`);
    loadAll();
  };

  if (!core) return <div className="card">Loading DanpheEMR Settings...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Hospital Settings (DanpheEMR Config)</h1>
      </div>

      {/* DanpheEMR Settings Top Navigation Pills */}
      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {SETTINGS_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn btn-sm ${activeTab === t.id ? '' : 'btn-secondary'}`}
            onClick={() => selectTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {savedMsg && (
        <div style={{ background: '#dcfce7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 14 }}>
          {savedMsg}
        </div>
      )}

      {/* 1. CORE CFG & TAX */}
      {(activeTab === 'EditCoreCFG' || activeTab === 'TaxManage') && (
        <div className="card" style={{ maxWidth: 720 }}>
          <h3 style={{ marginTop: 0 }}>{activeTab === 'TaxManage' ? 'Tax / GST Configuration' : 'Core Hospital Configuration'}</h3>
          <form onSubmit={saveCore} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {activeTab === 'EditCoreCFG' && (
              <>
                <div className="form-group"><label>Hospital Name</label><input className="input" value={core.hospitalName} onChange={(e) => setCore({ ...core, hospitalName: e.target.value })} /></div>
                <div className="form-group"><label>Tagline</label><input className="input" value={core.tagline} onChange={(e) => setCore({ ...core, tagline: e.target.value })} /></div>
                <div className="form-grid">
                  <div className="form-group"><label>Phone</label><input className="input" value={core.phone} onChange={(e) => setCore({ ...core, phone: e.target.value })} /></div>
                  <div className="form-group"><label>Email</label><input className="input" value={core.email} onChange={(e) => setCore({ ...core, email: e.target.value })} /></div>
                  <div className="form-group"><label>Website</label><input className="input" value={core.website} onChange={(e) => setCore({ ...core, website: e.target.value })} /></div>
                  <div className="form-group"><label>Currency Symbol</label><input className="input" value={core.currencySymbol} onChange={(e) => setCore({ ...core, currencySymbol: e.target.value })} /></div>
                </div>
                <div className="form-group"><label>Address</label><input className="input" value={core.address} onChange={(e) => setCore({ ...core, address: e.target.value })} /></div>
              </>
            )}
            <div className="form-group" style={{ maxWidth: 220 }}>
              <label>Default Tax / GST Rate (%)</label>
              <input className="input" type="number" step="0.1" value={core.taxRatePercent} onChange={(e) => setCore({ ...core, taxRatePercent: e.target.value })} />
            </div>
            <button className="btn" type="submit" style={{ alignSelf: 'flex-start' }}>Save Configuration</button>
          </form>
        </div>
      )}

      {/* 2. DEPARTMENTS */}
      {activeTab === 'DepartmentsManage' && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Manage Departments</h3>
          <form onSubmit={addDepartment} className="form-grid" style={{ marginBottom: 16 }}>
            <input className="input" placeholder="Department Name *" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} required />
            <input className="input" placeholder="Code (e.g., DERM) *" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} required />
            <input className="input" placeholder="Description" value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} />
            <button className="btn" type="submit"><Plus size={15} /> Add Department</button>
          </form>
          <table>
            <thead><tr><th>Code</th><th>Department Name</th><th>Description</th></tr></thead>
            <tbody>{departments.map((d) => <tr key={d.id}><td><strong>{d.code}</strong></td><td>{d.name}</td><td>{d.description}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      {/* 3. EMPLOYEES / DOCTORS */}
      {activeTab === 'EmployeeManage' && (
        <div className="card table-wrap">
          <h3 style={{ marginTop: 0 }}>Employees & Doctors Directory</h3>
          <table>
            <thead><tr><th>Name</th><th>Department</th><th>Specialization</th><th>Qualification</th><th>OPD Fee</th><th>Phone</th></tr></thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d.id}><td><strong>{d.fullName}</strong></td><td>{d.departmentName}</td><td>{d.specialization}</td><td>{d.qualification}</td><td>₹{d.consultationFee}</td><td>{d.phone}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. ADT (WARDS & BEDS) */}
      {activeTab === 'ADTManage' && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>ADT Settings — Wards & Beds</h3>
          <form onSubmit={addBed} className="form-grid" style={{ marginBottom: 16 }}>
            <select className="select" value={bedForm.wardName} onChange={(e) => setBedForm({ ...bedForm, wardName: e.target.value })}>
              {['General Ward', 'Semi-Private', 'Private Room', 'ICU', 'NICU'].map((w) => <option key={w}>{w}</option>)}
            </select>
            <input className="input" placeholder="Bed Code (e.g., GEN-03) *" value={bedForm.bedCode} onChange={(e) => setBedForm({ ...bedForm, bedCode: e.target.value })} required />
            <input className="input" type="number" placeholder="Daily Rate" value={bedForm.dailyRate} onChange={(e) => setBedForm({ ...bedForm, dailyRate: e.target.value })} required />
            <button className="btn" type="submit"><Plus size={15} /> Add Bed</button>
          </form>
          <table>
            <thead><tr><th>Bed Code</th><th>Ward</th><th>Daily Rate</th><th>Status</th></tr></thead>
            <tbody>
              {beds.map((b) => (
                <tr key={b.id}><td><strong>{b.bedCode}</strong></td><td>{b.wardName}</td><td>₹{b.dailyRate}</td><td><span className={`badge ${b.isOccupied ? 'badge-danger' : 'badge-success'}`}>{b.isOccupied ? 'Occupied' : 'Available'}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. BILLING & RADIOLOGY ITEMS */}
      {(activeTab === 'BillingManage' || activeTab === 'RadiologyManage') && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>{activeTab === 'RadiologyManage' ? 'Radiology Imaging Setup' : 'Billing Service Items'}</h3>
          <form onSubmit={addService} className="form-grid" style={{ marginBottom: 16 }}>
            <input className="input" placeholder="Service / Scan Name *" value={srvForm.serviceName} onChange={(e) => setSrvForm({ ...srvForm, serviceName: e.target.value })} required />
            <select className="select" value={activeTab === 'RadiologyManage' ? 'Radiology' : srvForm.category} onChange={(e) => setSrvForm({ ...srvForm, category: e.target.value })}>
              {['Consultation', 'Lab', 'Radiology', 'Procedure', 'BedCharge', 'Other'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input className="input" type="number" placeholder="Price (₹)" value={srvForm.price} onChange={(e) => setSrvForm({ ...srvForm, price: e.target.value })} required />
            <button className="btn" type="submit"><Plus size={15} /> Add Item</button>
          </form>
          <table>
            <thead><tr><th>Code</th><th>Name</th><th>Category</th><th>Price</th></tr></thead>
            <tbody>
              {services
                .filter((s) => activeTab !== 'RadiologyManage' || s.category === 'Radiology')
                .map((s) => (
                  <tr key={s.id}><td><strong>{s.serviceCode}</strong></td><td>{s.serviceName}</td><td><span className="badge">{s.category}</span></td><td>₹{s.price}</td></tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. SECURITY (USERS) */}
      {activeTab === 'SecurityManage' && (
        <div className="card table-wrap">
          <h3 style={{ marginTop: 0 }}>Security — Active Users & Roles</h3>
          <table>
            <thead><tr><th>Full Name</th><th>Username</th><th>Email</th><th>Role</th><th>Phone</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}><td><strong>{u.fullName}</strong></td><td>{u.username}</td><td>{u.email}</td><td><span className="badge badge-info">{u.role}</span></td><td>{u.phone}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 7. DYNAMIC MASTER TABS (Banks, ExtReferral, Geolocation, PaymentModes, PriceCategory, Clinical, Printers, Templates) */}
      {currentTabMeta?.masterCat && (
        <div className="card">
          <h3 style={{ marginTop: 0 }}>{currentTabMeta.label} Management</h3>
          <form onSubmit={addMaster} className="form-grid" style={{ marginBottom: 16 }}>
            <input className="input" placeholder={currentTabMeta.cols[0]} value={masterForm.code} onChange={(e) => setMasterForm({ ...masterForm, code: e.target.value })} required />
            <input className="input" placeholder={`${currentTabMeta.cols[1]} *`} value={masterForm.name} onChange={(e) => setMasterForm({ ...masterForm, name: e.target.value })} required />
            <input className="input" placeholder={currentTabMeta.cols[2]} value={masterForm.subValue} onChange={(e) => setMasterForm({ ...masterForm, subValue: e.target.value })} />
            <input className="input" placeholder={currentTabMeta.cols[3]} value={masterForm.extraInfo} onChange={(e) => setMasterForm({ ...masterForm, extraInfo: e.target.value })} />
            <button className="btn" type="submit"><Plus size={15} /> Add</button>
          </form>

          <table>
            <thead>
              <tr>
                <th>{currentTabMeta.cols[0]}</th>
                <th>{currentTabMeta.cols[1]}</th>
                <th>{currentTabMeta.cols[2]}</th>
                <th>{currentTabMeta.cols[3]}</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {masters.filter((m) => m.category === currentTabMeta.masterCat).length === 0 ? (
                <tr><td colSpan="5">No records found.</td></tr>
              ) : (
                masters
                  .filter((m) => m.category === currentTabMeta.masterCat)
                  .map((m) => (
                    <tr key={m.id}>
                      <td><strong>{m.code}</strong></td>
                      <td>{m.name}</td>
                      <td>{m.subValue}</td>
                      <td>{m.extraInfo}</td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => deleteMaster(m.id)} title="Remove">
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
