import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function HospitalOperations() {
  const [activeTab, setActiveTab] = useState('vaccination'); // 'vaccination' | 'wardsupply' | 'cssd' | 'assets'
  const [vaccinations, setVaccinations] = useState([]);
  const [wardSupply, setWardSupply] = useState([]);
  const [cssd, setCssd] = useState([]);
  const [assets, setAssets] = useState([]);
  const [patients, setPatients] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [vacForm, setVacForm] = useState({ patientId: '', vaccineName: 'COVID-19 / Tetanus', doseNumber: 'Dose 1', givenDate: new Date().toISOString().split('T')[0] });
  const [wsForm, setWsForm] = useState({ wardName: 'General Ward', itemName: 'Surgical Gloves', quantity: 5 });
  const [cssdForm, setCssdForm] = useState({ instrumentSet: 'Minor OT Set', sterilizationMethod: 'Autoclave' });
  const [assetForm, setAssetForm] = useState({ assetName: '', category: 'Medical Equipment', department: 'ICU', purchaseCost: 50000 });

  const loadData = async () => {
    const [vRes, wRes, cRes, aRes, pRes] = await Promise.all([
      apiClient.get('/operations/vaccinations'),
      apiClient.get('/operations/ward-supply'),
      apiClient.get('/operations/cssd'),
      apiClient.get('/operations/assets'),
      apiClient.get('/patients'),
    ]);
    setVaccinations(vRes.data);
    setWardSupply(wRes.data);
    setCssd(cRes.data);
    setAssets(aRes.data);
    setPatients(pRes.data);
  };

  const [searchParams] = useSearchParams();

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (['vaccination', 'wardsupply', 'cssd', 'assets'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  useEffect(() => { loadData(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (activeTab === 'vaccination') await apiClient.post('/operations/vaccinations', vacForm);
    else if (activeTab === 'wardsupply') await apiClient.post('/operations/ward-supply', { ...wsForm, quantity: Number(wsForm.quantity) });
    else if (activeTab === 'cssd') await apiClient.post('/operations/cssd', cssdForm);
    else await apiClient.post('/operations/assets', { ...assetForm, purchaseCost: Number(assetForm.purchaseCost) });
    setShowModal(false);
    loadData();
  };

  const issueWardSupply = async (id) => {
    await apiClient.post(`/operations/ward-supply/${id}/issue`);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Vaccination, Ward Supply, CSSD & Assets</h1>
        <button className="btn" onClick={() => setShowModal(true)}><Plus size={16} /> Add Record</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button className={`btn ${activeTab === 'vaccination' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('vaccination')}>Vaccination ({vaccinations.length})</button>
        <button className={`btn ${activeTab === 'wardsupply' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('wardsupply')}>Ward Supply ({wardSupply.length})</button>
        <button className={`btn ${activeTab === 'cssd' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('cssd')}>CSSD Sterilization ({cssd.length})</button>
        <button className={`btn ${activeTab === 'assets' ? '' : 'btn-secondary'}`} onClick={() => setActiveTab('assets')}>Fixed Assets ({assets.length})</button>
      </div>

      {activeTab === 'vaccination' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Vaccine</th><th>Dose</th><th>Given Date</th><th>Administered By</th></tr></thead>
            <tbody>
              {vaccinations.length === 0 ? <tr><td colSpan="5">No vaccination records.</td></tr> : vaccinations.map((v) => (
                <tr key={v.id}><td>{v.patientName} ({v.patientCode})</td><td><strong>{v.vaccineName}</strong></td><td>{v.doseNumber}</td><td>{new Date(v.givenDate).toLocaleDateString()}</td><td>{v.administeredBy}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'wardsupply' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Request #</th><th>Ward</th><th>Item</th><th>Qty</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {wardSupply.length === 0 ? <tr><td colSpan="6">No ward supply requests.</td></tr> : wardSupply.map((w) => (
                <tr key={w.id}>
                  <td><strong>{w.requestNumber}</strong></td><td>{w.wardName}</td><td>{w.itemName}</td><td>{w.quantity}</td>
                  <td><span className={`badge ${w.status === 'Issued' ? 'badge-success' : 'badge-warning'}`}>{w.status}</span></td>
                  <td>{w.status === 'Requested' && <button className="btn btn-sm" onClick={() => issueWardSupply(w.id)}>Issue</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'cssd' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Batch Code</th><th>Instrument Set</th><th>Method</th><th>Sterilized By</th><th>Date</th></tr></thead>
            <tbody>
              {cssd.length === 0 ? <tr><td colSpan="5">No CSSD sterilization logs.</td></tr> : cssd.map((c) => (
                <tr key={c.id}><td><strong>{c.batchCode}</strong></td><td>{c.instrumentSet}</td><td><span className="badge badge-info">{c.sterilizationMethod}</span></td><td>{c.sterilizedBy}</td><td>{new Date(c.sterilizedAt).toLocaleDateString()}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'assets' && (
        <div className="card table-wrap">
          <table>
            <thead><tr><th>Asset Code</th><th>Asset Name</th><th>Category</th><th>Department</th><th>Cost (₹)</th><th>Status</th></tr></thead>
            <tbody>
              {assets.length === 0 ? <tr><td colSpan="6">No fixed assets recorded.</td></tr> : assets.map((a) => (
                <tr key={a.id}><td><strong>{a.assetCode}</strong></td><td>{a.assetName}</td><td>{a.category}</td><td>{a.department}</td><td>₹{a.purchaseCost}</td><td><span className="badge badge-success">{a.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>Add {activeTab.toUpperCase()} Record</h3>
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {activeTab === 'vaccination' && (
                <>
                  <div className="form-group">
                    <label>Patient *</label>
                    <select className="select" value={vacForm.patientId} onChange={(e) => setVacForm({ ...vacForm, patientId: e.target.value })} required>
                      <option value="">-- Select Patient --</option>
                      {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><label>Vaccine Name *</label><input className="input" value={vacForm.vaccineName} onChange={(e) => setVacForm({ ...vacForm, vaccineName: e.target.value })} required /></div>
                  <div className="form-group"><label>Dose</label><input className="input" value={vacForm.doseNumber} onChange={(e) => setVacForm({ ...vacForm, doseNumber: e.target.value })} /></div>
                </>
              )}
              {activeTab === 'wardsupply' && (
                <>
                  <div className="form-group"><label>Ward Name</label><input className="input" value={wsForm.wardName} onChange={(e) => setWsForm({ ...wsForm, wardName: e.target.value })} required /></div>
                  <div className="form-group"><label>Item Name *</label><input className="input" value={wsForm.itemName} onChange={(e) => setWsForm({ ...wsForm, itemName: e.target.value })} required /></div>
                  <div className="form-group"><label>Quantity</label><input className="input" type="number" value={wsForm.quantity} onChange={(e) => setWsForm({ ...wsForm, quantity: e.target.value })} /></div>
                </>
              )}
              {activeTab === 'cssd' && (
                <>
                  <div className="form-group"><label>Instrument Set *</label><input className="input" value={cssdForm.instrumentSet} onChange={(e) => setCssdForm({ ...cssdForm, instrumentSet: e.target.value })} required /></div>
                  <div className="form-group"><label>Sterilization Method</label><select className="select" value={cssdForm.sterilizationMethod} onChange={(e) => setCssdForm({ ...cssdForm, sterilizationMethod: e.target.value })}><option>Autoclave</option><option>EO Gas</option><option>Plasma</option></select></div>
                </>
              )}
              {activeTab === 'assets' && (
                <>
                  <div className="form-group"><label>Asset Name *</label><input className="input" value={assetForm.assetName} onChange={(e) => setAssetForm({ ...assetForm, assetName: e.target.value })} required /></div>
                  <div className="form-group"><label>Category</label><select className="select" value={assetForm.category} onChange={(e) => setAssetForm({ ...assetForm, category: e.target.value })}><option>Medical Equipment</option><option>IT</option><option>Furniture</option><option>Vehicle</option></select></div>
                  <div className="form-group"><label>Department</label><input className="input" value={assetForm.department} onChange={(e) => setAssetForm({ ...assetForm, department: e.target.value })} /></div>
                  <div className="form-group"><label>Purchase Cost (₹)</label><input className="input" type="number" value={assetForm.purchaseCost} onChange={(e) => setAssetForm({ ...assetForm, purchaseCost: e.target.value })} /></div>
                </>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
