import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, Moon, Search, Settings, Sun, UserCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppNotification, UserAccount } from '../types/ems';
import { Avatar } from './Avatar';
import { NotificationDropdown } from './NotificationDropdown';

interface NavbarProps {
  title: string;
  user: UserAccount;
  notifications: AppNotification[];
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (val: string) => void;
  onOpenMobileMenu: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onClearNotifications: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  title,
  user,
  notifications,
  searchValue,
  searchPlaceholder = 'Search...',
  onSearchChange,
  onOpenMobileMenu,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onClearNotifications,
  onLogout,
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  );
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem('ems-theme', nextTheme);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold text-slate-900 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
        {onSearchChange && (
          <div className="hidden md:flex items-center relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchValue ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 placeholder:text-slate-400 focus:bg-white transition-colors"
            />
          </div>
        )}

        <NotificationDropdown
          notifications={notifications}
          role={user.role}
          onMarkRead={onMarkNotificationRead}
          onMarkAllRead={onMarkAllNotificationsRead}
          onClearAll={onClearNotifications}
        />

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setProfileOpen((p) => !p)}
            className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <Avatar src={user.avatar} name={user.name} size="sm" />
            <div className="hidden sm:block text-left max-w-[140px]">
              <p className="text-sm font-medium text-slate-800 truncate leading-tight">{user.name}</p>
              <p className="text-[11px] text-slate-500 capitalize leading-tight">{user.role}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                <p className="text-xs text-slate-500 truncate">{user.email}</p>
              </div>
              {user.role === 'employee' && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/employee/profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 text-left"
                >
                  <UserCircle2 className="w-4 h-4 text-slate-400" />
                  My Profile
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate(user.role === 'admin' ? '/admin/settings' : '/employee/settings');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 text-left"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Settings
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#DC2626] hover:bg-red-50 text-left"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
