import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Ambulance,
  BarChart3,
  BedDouble,
  BookOpen,
  Boxes,
  Calendar,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Pill,
  Scissors,
  Settings,
  Stethoscope,
  UserCog,
  Users,
} from 'lucide-react';
import { useAuth } from './AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const accordionGroups = [
    {
      key: 'patients',
      label: 'Patient',
      icon: Users,
      children: [
        { to: '/patients', label: 'Search Patient' },
        { to: '/patients?action=register', label: 'Register Patient' },
      ],
    },
    {
      key: 'appointments',
      label: 'Appointment',
      icon: Calendar,
      children: [
        { to: '/appointments', label: 'Book OPD Visit' },
        { to: '/appointments?tab=queue', label: 'Live OPD Queue' },
      ],
    },
    {
      key: 'clinical',
      label: 'Clinical / Doctor',
      icon: Stethoscope,
      children: [
        { to: '/clinical', label: 'Doctor Workbench' },
        { to: '/clinical?tab=notes', label: 'Patient EMR & Rx' },
        { to: '/doctors', label: 'Doctors & Depts' },
      ],
    },
    {
      key: 'adt',
      label: 'ADT / IPD',
      icon: BedDouble,
      children: [
        { to: '/adt', label: 'Admitted Patients' },
        { to: '/adt?tab=beds', label: 'Ward & Bed Board' },
      ],
    },
    {
      key: 'ot_maternity',
      label: 'OT & Maternity',
      icon: Scissors,
      children: [
        { to: '/ot', label: 'Operation Theatre' },
        { to: '/maternity', label: 'Maternity & Delivery' },
      ],
    },
    {
      key: 'diagnostics',
      label: 'Lab & Radiology',
      icon: FlaskConical,
      children: [
        { to: '/labs', label: 'Laboratory' },
        { to: '/radiology', label: 'Radiology' },
      ],
    },
    {
      key: 'pharmacy',
      label: 'Pharmacy',
      icon: Pill,
      children: [
        { to: '/pharmacy', label: 'Dispensary Sales' },
        { to: '/pharmacy?tab=stock', label: 'Medicine Stock' },
      ],
    },
    {
      key: 'inventory_ops',
      label: 'Inventory & Ops',
      icon: Boxes,
      children: [
        { to: '/inventory', label: 'Inventory Stock' },
        { to: '/inventory?tab=po', label: 'Purchase Orders' },
        { to: '/operations?tab=vaccination', label: 'Vaccination' },
        { to: '/operations?tab=wardsupply', label: 'Ward Supply' },
        { to: '/operations?tab=cssd', label: 'CSSD Sterilization' },
        { to: '/operations?tab=assets', label: 'Fixed Assets' },
      ],
    },
    {
      key: 'billing',
      label: 'Billing & Insurance',
      icon: CreditCard,
      children: [
        { to: '/billing', label: 'Invoices & Billing' },
        { to: '/billing?tab=deposits', label: 'Deposits / Advance' },
        { to: '/billing?tab=services', label: 'Service Price Master' },
        { to: '/insurance', label: 'Insurance Claims' },
        { to: '/insurance?tab=ssu', label: 'SSU Charity Schemes' },
      ],
    },
    {
      key: 'finance_hr',
      label: 'Accounting & HR',
      icon: BookOpen,
      children: [
        { to: '/accounting', label: 'Accounting & Ledger' },
        { to: '/payroll', label: 'Staff Payroll' },
        { to: '/payroll?tab=incentives', label: 'Doctor Incentives' },
      ],
    },
  ];

  if (user?.role === 'Admin') {
    accordionGroups.push({
      key: 'admin',
      label: 'Settings',
      icon: Settings,
      children: [
        { to: '/settings?tab=EditCoreCFG', label: 'Core CFG' },
        { to: '/settings?tab=DepartmentsManage', label: 'Departments' },
        { to: '/settings?tab=EmployeeManage', label: 'Employees / Doctors' },
        { to: '/settings?tab=ADTManage', label: 'ADT (Wards & Beds)' },
        { to: '/settings?tab=BillingManage', label: 'Billing Items' },
        { to: '/settings?tab=RadiologyManage', label: 'Radiology Items' },
        { to: '/settings?tab=SecurityManage', label: 'Security & Roles' },
        { to: '/users', label: 'Users Management' },
        { to: '/settings?tab=TaxManage', label: 'Tax / GST' },
        { to: '/settings?tab=Banks', label: 'Banks & Payment Modes' },
        { to: '/settings?tab=GeolocationManage', label: 'Geolocation & Referral' },
        { to: '/settings?tab=Printers', label: 'Printers & Templates' },
      ],
    });
  }

  const [openKey, setOpenKey] = useState('patients');

  useEffect(() => {
    const currentPath = location.pathname;
    const match = accordionGroups.find((g) => g.children.some((c) => c.to.split('?')[0] === currentPath));
    if (match) setOpenKey(match.key);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isSubActive = (to) => {
    const currentFull = `${location.pathname}${location.search}`;
    if (to.includes('?')) return currentFull === to;
    return location.pathname === to && !location.search;
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar" style={{ overflowY: 'auto' }}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Activity size={20} />
          </div>
          <div>
            <h2>HMEMR</h2>
            <span>Hospital Management</span>
          </div>
        </div>

        <nav style={{ flex: 1 }}>
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={17} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/emergency" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Ambulance size={17} />
            <span>Emergency (ER)</span>
          </NavLink>

          {accordionGroups.map((group) => {
            const Icon = group.icon;
            const isOpen = openKey === group.key;
            return (
              <div className="accordion-group" key={group.key}>
                <button
                  type="button"
                  className={`accordion-header ${isOpen ? 'open' : ''}`}
                  onClick={() => setOpenKey(isOpen ? '' : group.key)}
                >
                  <span className="accordion-left">
                    <Icon size={17} />
                    <span>{group.label}</span>
                  </span>
                  {isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                </button>

                {isOpen && (
                  <div className="accordion-body">
                    {group.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        className={() => `sub-nav-link ${isSubActive(child.to) ? 'active' : ''}`}
                      >
                        {child.label}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <NavLink to="/reports" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <BarChart3 size={17} />
            <span>MIS Reports</span>
          </NavLink>
        </nav>

        <button className="btn btn-secondary" onClick={handleLogout} style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}>
          <LogOut size={16} />
          Logout
        </button>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Hospital EMR Command Center</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>Multi-Module Clinical &amp; Billing Suite</div>
          </div>
          <div className="user-pill">
            <div className="user-avatar">{initials}</div>
            <span style={{ fontSize: 13.5, fontWeight: 600 }}>{user?.fullName}</span>
            <span className="badge badge-info">{user?.role}</span>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
