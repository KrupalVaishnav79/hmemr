import { useEffect, useState } from 'react';
import { FlaskConical, Plus, Printer } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Lab() {
  const [reqs, setReqs] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ patientId: '', doctorId: '', testName: 'Complete Blood Count (CBC)', specimenType: 'Blood' });

  const [resultModal, setResultModal] = useState(null);
  const [resultRows, setResultRows] = useState([{ parameterName: 'Hemoglobin', value: '', unit: 'g/dL', normalRange: '13.0 - 17.0', isAbnormal: false }]);
  const [comments, setComments] = useState('');

  const [printReport, setPrintReport] = useState(null);

  const loadData = async () => {
    const [lRes, pRes, dRes] = await Promise.all([
      apiClient.get('/lab', { params: statusFilter ? { status: statusFilter } : {} }),
      apiClient.get('/patients'),
      apiClient.get('/doctors'),
    ]);
    setReqs(lRes.data);
    setPatients(pRes.data);
    setDoctors(dRes.data);
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await apiClient.post('/lab', createForm);
    setShowCreate(false);
    loadData();
  };

  const collectSample = async (id) => {
    await apiClient.post(`/lab/${id}/collect-sample`);
    loadData();
  };

  const openResultModal = (req) => {
    setResultModal(req);
    setResultRows(
      req.results?.length
        ? req.results
        : [{ parameterName: req.testName, value: '', unit: '', normalRange: '', isAbnormal: false }]
    );
    setComments(req.comments || '');
  };

  const saveResults = async (verify) => {
    await apiClient.post(`/lab/${resultModal.id}/results`, {
      results: resultRows.filter((r) => r.parameterName.trim()),
      comments,
      verify,
    });
    setResultModal(null);
    loadData();
  };

  return (
    <div>
      <div className="page-header">
        <h1>Laboratory Management</h1>
        <button className="btn" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> New Lab Requisition
        </button>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#64748b' }}>Status:</span>
        {['', 'Pending', 'SampleCollected', 'ResultAdded', 'Verified'].map((st) => (
          <button key={st || 'all'} className={`btn btn-sm ${statusFilter === st ? '' : 'btn-secondary'}`} onClick={() => setStatusFilter(st)}>
            {st || 'All'}
          </button>
        ))}
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Lab #</th>
              <th>Patient</th>
              <th>Test Name</th>
              <th>Specimen</th>
              <th>Sample Code</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {reqs.length === 0 ? (
              <tr><td colSpan="7">No lab requisitions found.</td></tr>
            ) : (
              reqs.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.requisitionNumber}</strong></td>
                  <td>{r.patientName} ({r.patientCode})</td>
                  <td>{r.testName}</td>
                  <td>{r.specimenType}</td>
                  <td>{r.sampleCode || '-'}</td>
                  <td>
                    <span className={`badge ${r.status === 'Verified' ? 'badge-success' : r.status === 'Pending' ? 'badge-warning' : 'badge-info'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {r.status === 'Pending' && (
                      <button className="btn btn-sm" onClick={() => collectSample(r.id)}>
                        <FlaskConical size={13} /> Collect Sample
                      </button>
                    )}
                    {(r.status === 'SampleCollected' || r.status === 'ResultAdded') && (
                      <button className="btn btn-sm" onClick={() => openResultModal(r)}>Enter Results</button>
                    )}
                    {(r.status === 'ResultAdded' || r.status === 'Verified') && (
                      <button className="btn btn-secondary btn-sm" onClick={() => setPrintReport(r)}>
                        <Printer size={13} /> Report
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* NEW LAB REQUISITION */}
      {showCreate && (
        <div className="modal-backdrop">
          <div className="modal">
            <h3 style={{ marginTop: 0 }}>New Lab Requisition</h3>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label>Patient *</label>
                <select className="select" value={createForm.patientId} onChange={(e) => setCreateForm({ ...createForm, patientId: e.target.value })} required>
                  <option value="">-- Select Patient --</option>
                  {patients.map((p) => <option key={p.id} value={p.id}>{p.patientCode} - {p.firstName} {p.lastName}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Referred By Doctor</label>
                <select className="select" value={createForm.doctorId} onChange={(e) => setCreateForm({ ...createForm, doctorId: e.target.value })}>
                  <option value="">-- Self / Walk-in --</option>
                  {doctors.map((d) => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Test Name *</label>
                  <input className="input" value={createForm.testName} onChange={(e) => setCreateForm({ ...createForm, testName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Specimen Type</label>
                  <select className="select" value={createForm.specimenType} onChange={(e) => setCreateForm({ ...createForm, specimenType: e.target.value })}>
                    {['Blood', 'Urine', 'Stool', 'Swab', 'Other'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn">Create Order</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ENTER RESULTS MODAL */}
      {resultModal && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 740 }}>
            <h3 style={{ marginTop: 0 }}>Lab Results — {resultModal.testName} ({resultModal.sampleCode})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: 'flex-end' }}
                onClick={() => setResultRows([...resultRows, { parameterName: '', value: '', unit: '', normalRange: '', isAbnormal: false }])}
              >
                + Add Parameter
              </button>
              {resultRows.map((row, idx) => (
                <div key={idx} className="form-grid">
                  <input className="input" placeholder="Parameter" value={row.parameterName} onChange={(e) => {
                    const list = [...resultRows]; list[idx].parameterName = e.target.value; setResultRows(list);
                  }} />
                  <input className="input" placeholder="Value" value={row.value} onChange={(e) => {
                    const list = [...resultRows]; list[idx].value = e.target.value; setResultRows(list);
                  }} />
                  <input className="input" placeholder="Unit" value={row.unit} onChange={(e) => {
                    const list = [...resultRows]; list[idx].unit = e.target.value; setResultRows(list);
                  }} />
                  <input className="input" placeholder="Normal Range" value={row.normalRange} onChange={(e) => {
                    const list = [...resultRows]; list[idx].normalRange = e.target.value; setResultRows(list);
                  }} />
                </div>
              ))}
              <div className="form-group">
                <label>Pathologist Comments</label>
                <input className="input" value={comments} onChange={(e) => setComments(e.target.value)} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setResultModal(null)}>Cancel</button>
                <button type="button" className="btn btn-secondary" onClick={() => saveResults(false)}>Save Draft</button>
                <button type="button" className="btn" onClick={() => saveResults(true)}>Save & Verify</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE LAB REPORT */}
      {printReport && (
        <div className="modal-backdrop">
          <div className="modal">
            <div style={{ border: '1px solid #cbd5e1', padding: 20, borderRadius: 10 }}>
              <div style={{ borderBottom: '2px solid #0f766e', paddingBottom: 8, marginBottom: 12 }}>
                <h2 style={{ margin: 0, color: '#0f766e' }}>HMEMR DIAGNOSTIC LABORATORY</h2>
                <div style={{ fontSize: 13, color: '#64748b' }}>{printReport.requisitionNumber} • Sample: {printReport.sampleCode}</div>
              </div>
              <div style={{ fontSize: 14, marginBottom: 12 }}>
                <strong>Patient:</strong> {printReport.patientName} ({printReport.patientCode}) | <strong>Test:</strong> {printReport.testName}
              </div>
              <table style={{ marginBottom: 12 }}>
                <thead>
                  <tr><th>Parameter</th><th>Result</th><th>Unit</th><th>Reference Range</th></tr>
                </thead>
                <tbody>
                  {printReport.results?.map((r, i) => (
                    <tr key={i}>
                      <td>{r.parameterName}</td>
                      <td><strong>{r.value}</strong></td>
                      <td>{r.unit}</td>
                      <td>{r.normalRange}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {printReport.comments && <div style={{ fontSize: 13 }}><strong>Comments:</strong> {printReport.comments}</div>}
              {printReport.verifiedBy && <div style={{ fontSize: 13, marginTop: 6 }}><strong>Verified By:</strong> {printReport.verifiedBy}</div>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 14 }}>
              <button type="button" className="btn btn-secondary" onClick={() => setPrintReport(null)}>Close</button>
              <button type="button" className="btn" onClick={() => window.print()}><Printer size={15} /> Print Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
