import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  Baby,
  BarChart3,
  BedDouble,
  BookOpen,
  Boxes,
  Calendar,
  CreditCard,
  FileText,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Pill,
  Scan,
  Scissors,
  Settings,
  ShieldCheck,
  Stethoscope,
  Syringe,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from './AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/patients', label: 'Patients', icon: Users },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/clinical', label: 'Clinical / EMR', icon: FileText },
    { to: '/emergency', label: 'Emergency (ER)', icon: Ambulance },
    { to: '/adt', label: 'ADT / IPD', icon: BedDouble },
    { to: '/ot', label: 'Operation Theatre', icon: Scissors },
    { to: '/maternity', label: 'Maternity', icon: Baby },
    { to: '/labs', label: 'Laboratory', icon: FlaskConical },
    { to: '/radiology', label: 'Radiology', icon: Scan },
    { to: '/pharmacy', label: 'Pharmacy', icon: Pill },
    { to: '/inventory', label: 'Inventory', icon: Boxes },
    { to: '/billing', label: 'Billing', icon: CreditCard },
    { to: '/insurance', label: 'Insurance & SSU', icon: ShieldCheck },
    { to: '/accounting', label: 'Accounting', icon: BookOpen },
    { to: '/payroll', label: 'Payroll & Incentives', icon: Wallet },
    { to: '/operations', label: 'Vaccination / CSSD', icon: Syringe },
    { to: '/reports', label: 'MIS Reports', icon: BarChart3 },
    { to: '/doctors', label: 'Doctors & Depts', icon: Stethoscope },
  ];

  if (user?.role === 'Admin') {
    navItems.push({ to: '/users', label: 'Users & Roles', icon: UserCog });
    navItems.push({ to: '/settings', label: 'Hospital Settings', icon: Settings });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" style={{ overflowY: 'auto' }}>
        <div className="sidebar-brand">
          <Activity size={26} color="#2dd4bf" />
          <div>
            <h2>HMEMR</h2>
            <span>Hospital Management</span>
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button className="btn btn-secondary" onClick={handleLogout} style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}>
          <LogOut size={16} />
          Logout
        </button>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ fontWeight: 600, fontSize: 15 }}>Hospital EMR Portal</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="badge badge-info">{user?.role}</span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>{user?.fullName}</span>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
