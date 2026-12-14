import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarCheck2,
  CalendarDays,
  CalendarPlus2,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Settings,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { CompanySettings, UserRole } from '../types/ems';
import { COMPANY_LOGO_ASSET } from '../data/initialData';

interface SidebarProps {
  role: UserRole;
  companySettings: CompanySettings;
  unreadCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  companySettings,
  unreadCount,
  mobileOpen,
  onCloseMobile,
  onLogout,
}) => {
  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const adminNav: NavItem[] = [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Employees', to: '/admin/employees', icon: Users },
    { label: 'Attendance', to: '/admin/attendance', icon: CalendarCheck2 },
    { label: 'Leave Management', to: '/admin/leaves', icon: CalendarDays },
    { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
    { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
    { label: 'Notifications', to: '/admin/notifications', icon: Bell, badge: unreadCount },
    { label: 'Settings', to: '/admin/settings', icon: Settings },
  ];

  const employeeNav: NavItem[] = [
    { label: 'Dashboard', to: '/employee/dashboard', icon: LayoutDashboard },
    { label: 'My Attendance', to: '/employee/attendance', icon: CalendarCheck2 },
    { label: 'Apply for Leave', to: '/employee/apply-leave', icon: CalendarPlus2 },
    { label: 'Leave History', to: '/employee/leave-history', icon: CalendarDays },
    { label: 'Projects', to: '/employee/projects', icon: FolderKanban },
    { label: 'My Profile', to: '/employee/profile', icon: UserCircle2 },
    { label: 'Notifications', to: '/employee/notifications', icon: Bell, badge: unreadCount },
    { label: 'Settings', to: '/employee/settings', icon: Settings },
  ];

  const items = role === 'admin' ? adminNav : employeeNav;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-64 select-none">
      {/* Brand header */}
      <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={companySettings.companyLogo || COMPANY_LOGO_ASSET}
            alt={companySettings.companyName}
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0 bg-white"
          />
          <span className="font-display font-bold text-slate-900 text-base truncate">
            {companySettings.companyName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto ems-scroll" aria-label="Main navigation">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-50 text-[#4F46E5]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="text-xs font-semibold text-[#4F46E5] tabular-nums">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout action */}
      <div className="p-3 border-t border-slate-200 shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:text-[#DC2626] hover:bg-red-50 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0 no-print">{sidebarContent}</aside>

      {/* Mobile/Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-slate-900/40" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};
