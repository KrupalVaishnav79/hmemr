import { useEffect, useState } from 'react';
import apiClient from '../shared/apiClient';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    apiClient.get('/dashboard/summary').then((res) => setSummary(res.data)).catch(() => {});
  }, []);

  if (!summary) return <div className="card">Loading dashboard...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Hospital Dashboard</h1>
      </div>

      <div className="grid-cards">
        <div className="card">
          <div className="stat-label">Total Patients</div>
          <div className="stat-value">{summary.totalPatients}</div>
        </div>
        <div className="card">
          <div className="stat-label">Active Doctors</div>
          <div className="stat-value">{summary.totalDoctors}</div>
        </div>
        <div className="card">
          <div className="stat-label">Today's Appointments</div>
          <div className="stat-value">{summary.todayAppointments}</div>
        </div>
        <div className="card">
          <div className="stat-label">Collected Revenue</div>
          <div className="stat-value" style={{ color: '#16a34a' }}>₹{summary.totalRevenue}</div>
        </div>
        <div className="card">
          <div className="stat-label">Pending Dues</div>
          <div className="stat-value" style={{ color: '#d97706' }}>₹{summary.pendingAmount}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Recent Appointments</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {summary.recentAppointments?.length === 0 ? (
                <tr><td colSpan="6">No appointments yet.</td></tr>
              ) : (
                summary.recentAppointments?.map((a) => (
                  <tr key={a.id}>
                    <td><strong>#{a.tokenNumber}</strong></td>
                    <td>{a.patientName} ({a.patientCode})</td>
                    <td>{a.doctorName}</td>
                    <td>{a.departmentName}</td>
                    <td>{new Date(a.appointmentDate).toLocaleDateString()} {a.timeSlot}</td>
                    <td><span className="badge badge-info">{a.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
