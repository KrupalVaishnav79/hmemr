import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, CreditCard, IndianRupee, Plus, Stethoscope, UserPlus, Users } from 'lucide-react';
import apiClient from '../shared/apiClient';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    apiClient.get('/dashboard/summary').then((res) => setSummary(res.data)).catch(() => {});
  }, []);

  if (!summary) return <div className="card">Loading dashboard...</div>;

  const kpis = [
    { label: 'Total Patients', value: summary.totalPatients, icon: Users, bg: '#e0f2fe', color: '#0284c7' },
    { label: 'Active Doctors', value: summary.totalDoctors, icon: Stethoscope, bg: '#ccfbf1', color: '#0d9488' },
    { label: "Today's Visits", value: summary.todayAppointments, icon: Calendar, bg: '#ede9fe', color: '#7c3aed' },
    { label: 'Collected Revenue', value: `₹${summary.totalRevenue}`, icon: IndianRupee, bg: '#dcfce7', color: '#16a34a' },
    { label: 'Pending Dues', value: `₹${summary.pendingAmount}`, icon: Clock, bg: '#fef3c7', color: '#d97706' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Hospital Dashboard</h1>
          <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>Real-time OPD, Clinical &amp; Billing overview</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-sm" onClick={() => navigate('/patients?action=register')}>
            <UserPlus size={14} /> Register Patient
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/appointments')}>
            <Plus size={14} /> Book OPD Visit
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/billing')}>
            <CreditCard size={14} /> New Invoice
          </button>
        </div>
      </div>

      <div className="grid-cards">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div className="card kpi-card" key={k.label}>
              <div>
                <div className="stat-label">{k.label}</div>
                <div className="stat-value" style={{ color: k.color }}>{k.value}</div>
              </div>
              <div className="kpi-icon" style={{ background: k.bg, color: k.color }}>
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>Recent Appointments</h3>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/appointments?tab=queue')}>
            View Live Queue
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date &amp; Slot</th>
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
                    <td>{a.patientName} <span style={{ color: '#64748b', fontSize: 12 }}>({a.patientCode})</span></td>
                    <td>{a.doctorName}</td>
                    <td>{a.departmentName}</td>
                    <td>{new Date(a.appointmentDate).toLocaleDateString()} • {a.timeSlot}</td>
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
