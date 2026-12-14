import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../../components/AppShell';
import { EmptyState } from '../../components/EmptyState';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTime } from '../../lib/helpers';
import { filterNotificationsForUser } from '../../lib/notifications';

export const NotificationsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotificationsForUser,
    showToast,
  } = useAppData();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    const list = filterNotificationsForUser(notifications, currentUser.role, currentUser.employeeId);
    return filter === 'unread' ? list.filter((n) => !n.read) : list;
  }, [currentUser, filter, notifications]);

  if (!currentUser) return null;

  const unreadCount = filterNotificationsForUser(
    notifications,
    currentUser.role,
    currentUser.employeeId
  ).filter((n) => !n.read).length;

  return (
    <AppShell title="Notifications">
      <div className="max-w-4xl space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filter === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                filter === 'unread' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  markAllNotificationsRead(currentUser.role, currentUser.employeeId);
                  showToast('All notifications marked as read.');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4F46E5] bg-indigo-50 hover:bg-indigo-100 rounded-lg"
              >
                <CheckCheck className="w-4 h-4" />
                Mark all as read
              </button>
            )}
            {userNotifications.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  clearNotificationsForUser(currentUser.role, currentUser.employeeId);
                  showToast('Notifications cleared.', 'info');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:text-[#DC2626] rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
                Clear all
              </button>
            )}
          </div>
        </div>

        {userNotifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="When leave requests, attendance check-ins, or profile updates occur, they will appear here."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {userNotifications.map((item) => (
              <div
                key={item.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  !item.read ? 'bg-indigo-50/35' : ''
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className={`text-sm ${!item.read ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'}`}>
                      {item.title}
                    </h3>
                    <span className="text-xs text-slate-400">· {formatRelativeTime(item.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.message}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(item.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                    >
                      Mark read
                    </button>
                  )}
                  {item.link && (
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id);
                        navigate(item.link!);
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-[#4F46E5] hover:underline"
                    >
                      Open
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};
