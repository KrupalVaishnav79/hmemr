import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Calendar,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  Stethoscope,
  UserCog,
  Users,
  FileText,
  FlaskConical,
  Scan,
  Pill,
  BedDouble,
  Boxes,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../shared/AuthContext';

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
    { to: '/adt', label: 'ADT / IPD', icon: BedDouble },
    { to: '/labs', label: 'Laboratory', icon: FlaskConical },
    { to: '/radiology', label: 'Radiology', icon: Scan },
    { to: '/pharmacy', label: 'Pharmacy', icon: Pill },
    { to: '/inventory', label: 'Inventory', icon: Boxes },
    { to: '/billing', label: 'Billing', icon: CreditCard },
    { to: '/reports', label: 'MIS Reports', icon: BarChart3 },
    { to: '/doctors', label: 'Doctors & Depts', icon: Stethoscope },
  ];

  if (user?.role === 'Admin') {
    navItems.push({ to: '/users', label: 'Users & Roles', icon: UserCog });
    navItems.push({ to: '/settings', label: 'Hospital Settings', icon: Settings });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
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

        <button className="btn btn-secondary" onClick={handleLogout} style={{ width: '100%', justifyContent: 'center' }}>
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
