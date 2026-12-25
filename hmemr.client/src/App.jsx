import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './app/shared/AuthContext';
import Layout from './app/shared/Layout';
import Login from './app/account/Login';
import Dashboard from './app/dashboards/Dashboard';
import Patients from './app/patients/Patients';
import Appointments from './app/appointments/Appointments';
import ClinicalWorkbench from './app/clinical/ClinicalWorkbench';
import Admission from './app/adt/Admission';
import Lab from './app/labs/Lab';
import Radiology from './app/radiology/Radiology';
import Pharmacy from './app/pharmacy/Pharmacy';
import Inventory from './app/inventory/Inventory';
import Billing from './app/billing/Billing';
import Reports from './app/reporting/Reports';
import Doctors from './app/doctors/Doctors';
import Users from './app/security/Users';
import Settings from './app/settings-new/Settings';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="patients" element={<Patients />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="clinical" element={<ClinicalWorkbench />} />
            <Route path="adt" element={<Admission />} />
            <Route path="labs" element={<Lab />} />
            <Route path="radiology" element={<Radiology />} />
            <Route path="pharmacy" element={<Pharmacy />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="billing" element={<Billing />} />
            <Route path="reports" element={<Reports />} />
            <Route path="doctors" element={<Doctors />} />
            <Route path="users" element={<Users />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
