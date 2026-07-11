import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { ToastProvider } from './components/common/Toast';
import { AdminLayout } from './layouts/AdminLayout';
import { TenantLayout } from './layouts/TenantLayout';
import { WorkerLayout } from './layouts/WorkerLayout';

// Auth & Login
import { Login } from './pages/Login/Login';

// Admin Pages
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Rooms } from './pages/Rooms/Rooms';
import { Tenants } from './pages/Tenants/Tenants';
import { Maintenance } from './pages/Maintenance/Maintenance';
import { Payments } from './pages/Payments/Payments';
import { Visitors } from './pages/Visitors/Visitors';
import { Inventory } from './pages/Inventory/Inventory';
import { Workers } from './pages/Workers/Workers';
import { Notices } from './pages/Notices/Notices';
import { Reports } from './pages/Reports/Reports';
import { Settings } from './pages/Settings/Settings';

// Portals
import { TenantPortal } from './pages/Tenant/TenantPortal';
import { WorkerPortal } from './pages/Worker/WorkerPortal';

import { Chatbot } from './components/common/Chatbot';

// Protected Route helper wrapper
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAppState();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Admin Layout wrapper using React Router Outlet
const AdminRouteWrapper: React.FC = () => {
  return (
    <ProtectedRoute>
      <AdminLayout>
        <Outlet />
      </AdminLayout>
    </ProtectedRoute>
  );
};

// Tenant Portal wrapper for bottom tabs routing
const TenantPortalWrapper: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  return (
    <ProtectedRoute>
      <TenantLayout activeTab={activeTab} setActiveTab={setActiveTab}>
        <TenantPortal activeTab={activeTab} />
      </TenantLayout>
    </ProtectedRoute>
  );
};

// Worker Portal wrapper for bottom tabs routing
const WorkerPortalWrapper: React.FC = () => {
  const [activeTab, setActiveTab] = useState('jobs');
  return (
    <ProtectedRoute>
      <WorkerLayout activeTab={activeTab} setActiveTab={setActiveTab}>
        <WorkerPortal activeTab={activeTab} setActiveTab={setActiveTab} />
      </WorkerLayout>
    </ProtectedRoute>
  );
};

// Global App wrapper with Chatbot conditional injection
const GlobalContent: React.FC = () => {
  const { isAuthenticated } = useAppState();
  return (
    <>
      <Routes>
        {/* Login Route */}
        <Route path="/login" element={<Login />} />

        {/* Redirect root to login page */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Admin Workspace Routes */}
        <Route path="/admin" element={<AdminRouteWrapper />}>
          <Route index element={<Dashboard />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="tenants" element={<Tenants />} />
          <Route path="maintenance" element={<Maintenance />} />
          <Route path="payments" element={<Payments />} />
          <Route path="visitors" element={<Visitors />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="workers" element={<Workers />} />
          <Route path="notices" element={<Notices />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Tenant Sandbox Portal Route */}
        <Route path="/tenant" element={<TenantPortalWrapper />} />

        {/* Worker Sandbox Portal Route */}
        <Route path="/worker" element={<WorkerPortalWrapper />} />

        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      {isAuthenticated && <Chatbot />}
    </>
  );
};

export default function App() {
  return (
    <AppStateProvider>
      <ToastProvider>
        <BrowserRouter>
          <GlobalContent />
        </BrowserRouter>
      </ToastProvider>
    </AppStateProvider>
  );
}
