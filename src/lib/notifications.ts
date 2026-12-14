import { AppNotification, NotificationType, UserRole } from '../types/ems';
import { generateId } from './helpers';

export function buildNotification(params: {
  recipientRole: UserRole;
  recipientEmployeeId?: string;
  title: string;
  message: string;
  type?: NotificationType;
  link?: string;
}): AppNotification {
  return {
    id: generateId('notif'),
    recipientRole: params.recipientRole,
    recipientEmployeeId: params.recipientEmployeeId,
    title: params.title,
    message: params.message,
    type: params.type ?? 'info',
    read: false,
    link: params.link,
    createdAt: new Date().toISOString(),
  };
}

export function filterNotificationsForUser(
  notifications: AppNotification[],
  role: UserRole,
  employeeId?: string
): AppNotification[] {
  return notifications
    .filter((n) => {
      if (role === 'admin') return n.recipientRole === 'admin';
      return n.recipientRole === 'employee' && (!n.recipientEmployeeId || n.recipientEmployeeId === employeeId);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
