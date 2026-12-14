import React, { useMemo, useState } from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { filterNotificationsForUser } from '../lib/notifications';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

interface AppShellProps {
  title: string;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (val: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  title,
  searchValue,
  searchPlaceholder,
  onSearchChange,
  children,
}) => {
  const { currentUser, logout } = useAuth();
  const {
    notifications,
    companySettings,
    toasts,
    dismissToast,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotificationsForUser,
  } = useAppData();
  const [mobileOpen, setMobileOpen] = useState(false);

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return filterNotificationsForUser(notifications, currentUser.role, currentUser.employeeId);
  }, [notifications, currentUser]);

  const unreadCount = useMemo(
    () => userNotifications.filter((n) => !n.read).length,
    [userNotifications]
  );

  if (!currentUser) return null;

  return (
    <div className="ems-app min-h-screen flex bg-[#F8FAFC] text-[#1E293B]">
      <Sidebar
        role={currentUser.role}
        companySettings={companySettings}
        unreadCount={unreadCount}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title={title}
          user={currentUser}
          notifications={userNotifications}
          searchValue={searchValue}
          searchPlaceholder={searchPlaceholder}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onMarkNotificationRead={markNotificationRead}
          onMarkAllNotificationsRead={() =>
            markAllNotificationsRead(currentUser.role, currentUser.employeeId)
          }
          onClearNotifications={() =>
            clearNotificationsForUser(currentUser.role, currentUser.employeeId)
          }
          onLogout={logout}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0 no-print">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`ems-toast ems-toast-${toast.type} pointer-events-auto bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3 flex items-start gap-3`}
            >
              {toast.type === 'success' && (
                <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
              )}
              {toast.type === 'error' && (
                <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
              )}
              {toast.type === 'info' && (
                <Info className="w-5 h-5 text-[#4F46E5] shrink-0 mt-0.5" />
              )}
              <p className="text-sm text-slate-800 flex-1 leading-snug">{toast.text}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
