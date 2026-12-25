import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Reports() {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiClient.get('/reporting/overview').then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="card">Loading MIS reports...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>MIS & Revenue Reports</h1>
        <button className="btn btn-secondary" onClick={() => window.print()}>
          <Printer size={16} /> Print Report
        </button>
      </div>

      <div className="grid-cards">
        <div className="card">
          <div className="stat-label">Grand Total Revenue</div>
          <div className="stat-value" style={{ color: '#0f766e' }}>₹{data.grandTotalRevenue}</div>
        </div>
        <div className="card">
          <div className="stat-label">Hospital Billing Collected</div>
          <div className="stat-value" style={{ color: '#16a34a' }}>₹{data.hospitalCollected}</div>
        </div>
        <div className="card">
          <div className="stat-label">Pharmacy Sales</div>
          <div className="stat-value" style={{ color: '#2563eb' }}>₹{data.pharmacyCollected}</div>
        </div>
        <div className="card">
          <div className="stat-label">Pending Dues</div>
          <div className="stat-value" style={{ color: '#dc2626' }}>₹{data.hospitalPending}</div>
        </div>
      </div>

      <div className="grid-cards">
        <div className="card"><div className="stat-label">Total Patients</div><div className="stat-value">{data.totalPatients}</div></div>
        <div className="card"><div className="stat-label">Total Appointments</div><div className="stat-value">{data.totalAppointments}</div></div>
        <div className="card"><div className="stat-label">Active IPD Admissions</div><div className="stat-value">{data.activeAdmissions}</div></div>
        <div className="card"><div className="stat-label">Lab Tests / Radiology</div><div className="stat-value">{data.totalLabTests} / {data.totalRadiologyScans}</div></div>
      </div>

      <div className="card table-wrap">
        <h3 style={{ marginTop: 0 }}>Doctor-wise OPD & Revenue Summary</h3>
        <table>
          <thead>
            <tr>
              <th>Doctor</th>
              <th>Department</th>
              <th>Total Visits</th>
              <th>Completed Visits</th>
              <th>Consultation Revenue</th>
            </tr>
          </thead>
          <tbody>
            {data.doctorStats?.map((d, idx) => (
              <tr key={idx}>
                <td><strong>{d.doctorName}</strong></td>
                <td>{d.department}</td>
                <td>{d.totalVisits}</td>
                <td>{d.completedVisits}</td>
                <td><strong>₹{d.estimatedFeeRevenue}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
