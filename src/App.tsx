import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppDataProvider, useAppData } from './context/AppDataContext';
import { LoginPage } from './pages/auth/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { EmployeesPage } from './pages/admin/EmployeesPage';
import { AdminAttendancePage } from './pages/admin/AdminAttendancePage';
import { AdminLeavesPage } from './pages/admin/AdminLeavesPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { EmployeeDashboardPage } from './pages/employee/EmployeeDashboardPage';
import { EmployeeAttendancePage } from './pages/employee/EmployeeAttendancePage';
import { ApplyLeavePage } from './pages/employee/ApplyLeavePage';
import { LeaveHistoryPage } from './pages/employee/LeaveHistoryPage';
import { EmployeeProfilePage } from './pages/employee/EmployeeProfilePage';
import { EmployeeSettingsPage } from './pages/employee/EmployeeSettingsPage';
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { ProjectsPage } from './pages/shared/ProjectsPage';
import { UserRole } from './types/ems';

const RoleGuard: React.FC<{ allowedRole: UserRole; children: React.ReactNode }> = ({
  allowedRole,
  children,
}) => {
  const { currentUser, isAuthReady } = useAuth();
  const { showToast } = useAppData();

  const isUnauthorizedRole = Boolean(isAuthReady && currentUser && currentUser.role !== allowedRole);

  useEffect(() => {
    if (isUnauthorizedRole && currentUser) {
      showToast(
        `Access denied: ${currentUser.role === 'employee' ? 'Employee accounts cannot access Admin pages.' : 'Redirected to Admin portal.'}`,
        'error'
      );
    }
  }, [currentUser, isUnauthorizedRole, showToast]);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
        Loading workspace...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ unauthorized: 'Please sign in to access that page.' }}
      />
    );
  }

  if (currentUser.role !== allowedRole) {
    return (
      <Navigate
        to={currentUser.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard'}
        replace
      />
    );
  }

  return <>{children}</>;
};

const RootRedirect: React.FC = () => {
  const { currentUser, isAuthReady } = useAuth();
  if (!isAuthReady) return null;
  if (!currentUser) return <Navigate to="/login" replace />;
  return (
    <Navigate
      to={currentUser.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard'}
      replace
    />
  );
};

const LoginGate: React.FC = () => {
  const { currentUser, isAuthReady } = useAuth();
  if (!isAuthReady) return null;
  if (currentUser) {
    return (
      <Navigate
        to={currentUser.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard'}
        replace
      />
    );
  }
  return <LoginPage />;
};

export default function App() {
  useEffect(() => {
    const savedTheme = window.localStorage.getItem('ems-theme');
    const theme =
      savedTheme === 'dark' || savedTheme === 'light'
        ? savedTheme
        : window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
    document.documentElement.dataset.theme = theme;
  }, []);

  return (
    <AuthProvider>
      <AppDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginGate />} />

            {/* Admin Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <RoleGuard allowedRole="admin">
                  <AdminDashboardPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/employees"
              element={
                <RoleGuard allowedRole="admin">
                  <EmployeesPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/attendance"
              element={
                <RoleGuard allowedRole="admin">
                  <AdminAttendancePage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/leaves"
              element={
                <RoleGuard allowedRole="admin">
                  <AdminLeavesPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <RoleGuard allowedRole="admin">
                  <AdminReportsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/projects"
              element={
                <RoleGuard allowedRole="admin">
                  <ProjectsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/notifications"
              element={
                <RoleGuard allowedRole="admin">
                  <NotificationsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <RoleGuard allowedRole="admin">
                  <AdminSettingsPage />
                </RoleGuard>
              }
            />

            {/* Employee Protected Routes */}
            <Route
              path="/employee/dashboard"
              element={
                <RoleGuard allowedRole="employee">
                  <EmployeeDashboardPage />
                </RoleGuard>
              }
            />
            <Route
              path="/employee/attendance"
              element={
                <RoleGuard allowedRole="employee">
                  <EmployeeAttendancePage />
                </RoleGuard>
              }
            />
            <Route
              path="/employee/apply-leave"
              element={
                <RoleGuard allowedRole="employee">
                  <ApplyLeavePage />
                </RoleGuard>
              }
            />
            <Route
              path="/employee/leave-history"
              element={
                <RoleGuard allowedRole="employee">
                  <LeaveHistoryPage />
                </RoleGuard>
              }
            />
            <Route
              path="/employee/profile"
              element={
                <RoleGuard allowedRole="employee">
                  <EmployeeProfilePage />
                </RoleGuard>
              }
            />
            <Route
              path="/employee/projects"
              element={
                <RoleGuard allowedRole="employee">
                  <ProjectsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/employee/notifications"
              element={
                <RoleGuard allowedRole="employee">
                  <NotificationsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/employee/settings"
              element={
                <RoleGuard allowedRole="employee">
                  <EmployeeSettingsPage />
                </RoleGuard>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </AppDataProvider>
    </AuthProvider>
  );
}
