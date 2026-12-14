import {
  ActivityLog,
  Announcement,
  AppNotification,
  AttendanceRecord,
  CompanySettings,
  Employee,
  EmployeePreferences,
  LeaveRequest,
  UserAccount,
  Project,
} from '../types/ems';
import {
  createInitialActivityLogs,
  createInitialAnnouncements,
  createInitialAttendance,
  createInitialCompanySettings,
  createInitialEmployees,
  createInitialLeaveRequests,
  createInitialNotifications,
  createInitialUsers,
} from '../data/initialData';

export const EMS_STORAGE_KEYS = {
  INITIALIZED: 'ems_initialized_v1',
  USERS: 'ems_users',
  EMPLOYEES: 'ems_employees',
  ATTENDANCE: 'ems_attendance',
  LEAVE_REQUESTS: 'ems_leave_requests',
  NOTIFICATIONS: 'ems_notifications',
  COMPANY_SETTINGS: 'ems_company_settings',
  ANNOUNCEMENTS: 'ems_announcements',
  ACTIVITY_LOGS: 'ems_activity_logs',
  CURRENT_USER: 'ems_current_user',
  EMPLOYEE_PREFS: 'ems_employee_prefs',
  PROJECTS: 'ems_projects',
} as const;

export function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (parsed === null || parsed === undefined) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}

export function safeWriteStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export interface PersistedEmsBundle {
  users: UserAccount[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  notifications: AppNotification[];
  companySettings: CompanySettings;
  announcements: Announcement[];
  activityLogs: ActivityLog[];
  employeePrefs: EmployeePreferences;
  projects: Project[];
}

export function buildFreshDemoBundle(): PersistedEmsBundle {
  const employees = createInitialEmployees();
  const users = createInitialUsers(employees);
  const attendance = createInitialAttendance(employees);
  const leaveRequests = createInitialLeaveRequests();
  const notifications = createInitialNotifications();
  const companySettings = createInitialCompanySettings();
  const announcements = createInitialAnnouncements();
  const activityLogs = createInitialActivityLogs();
  const employeePrefs: EmployeePreferences = {
    compactTables: false,
    showWelcomeTips: true,
  };

  return {
    users,
    employees,
    attendance,
    leaveRequests,
    notifications,
    companySettings,
    announcements,
    activityLogs,
    employeePrefs,
    projects: [],
  };
}

export function saveAllBundle(bundle: PersistedEmsBundle): void {
  safeWriteStorage(EMS_STORAGE_KEYS.USERS, bundle.users);
  safeWriteStorage(EMS_STORAGE_KEYS.EMPLOYEES, bundle.employees);
  safeWriteStorage(EMS_STORAGE_KEYS.ATTENDANCE, bundle.attendance);
  safeWriteStorage(EMS_STORAGE_KEYS.LEAVE_REQUESTS, bundle.leaveRequests);
  safeWriteStorage(EMS_STORAGE_KEYS.NOTIFICATIONS, bundle.notifications);
  safeWriteStorage(EMS_STORAGE_KEYS.COMPANY_SETTINGS, bundle.companySettings);
  safeWriteStorage(EMS_STORAGE_KEYS.ANNOUNCEMENTS, bundle.announcements);
  safeWriteStorage(EMS_STORAGE_KEYS.ACTIVITY_LOGS, bundle.activityLogs);
  safeWriteStorage(EMS_STORAGE_KEYS.EMPLOYEE_PREFS, bundle.employeePrefs);
  safeWriteStorage(EMS_STORAGE_KEYS.PROJECTS, bundle.projects);
  safeWriteStorage(EMS_STORAGE_KEYS.INITIALIZED, true);
}

export function initializeOrLoadStorage(): PersistedEmsBundle {
  const isInitialized = safeReadStorage<boolean>(EMS_STORAGE_KEYS.INITIALIZED, false);
  if (!isInitialized) {
    const fresh = buildFreshDemoBundle();
    saveAllBundle(fresh);
    return fresh;
  }

  const defaults = buildFreshDemoBundle();
  const users = safeReadStorage<UserAccount[]>(EMS_STORAGE_KEYS.USERS, defaults.users);
  const employees = safeReadStorage<Employee[]>(EMS_STORAGE_KEYS.EMPLOYEES, defaults.employees);
  const attendance = safeReadStorage<AttendanceRecord[]>(EMS_STORAGE_KEYS.ATTENDANCE, defaults.attendance);
  const leaveRequests = safeReadStorage<LeaveRequest[]>(EMS_STORAGE_KEYS.LEAVE_REQUESTS, defaults.leaveRequests);
  const notifications = safeReadStorage<AppNotification[]>(EMS_STORAGE_KEYS.NOTIFICATIONS, defaults.notifications);
  const companySettings = safeReadStorage<CompanySettings>(
    EMS_STORAGE_KEYS.COMPANY_SETTINGS,
    defaults.companySettings
  );
  const announcements = safeReadStorage<Announcement[]>(EMS_STORAGE_KEYS.ANNOUNCEMENTS, defaults.announcements);
  const activityLogs = safeReadStorage<ActivityLog[]>(EMS_STORAGE_KEYS.ACTIVITY_LOGS, defaults.activityLogs);
  const projects = safeReadStorage<Project[]>(EMS_STORAGE_KEYS.PROJECTS, []);
  const employeePrefs = safeReadStorage<EmployeePreferences>(
    EMS_STORAGE_KEYS.EMPLOYEE_PREFS,
    defaults.employeePrefs
  );

  // Validate structural integrity in case LocalStorage was corrupted manually
  if (!Array.isArray(users) || users.length === 0 || !Array.isArray(employees)) {
    saveAllBundle(defaults);
    return defaults;
  }

  return {
    users,
    employees,
    attendance: Array.isArray(attendance) ? attendance : defaults.attendance,
    leaveRequests: Array.isArray(leaveRequests) ? leaveRequests : defaults.leaveRequests,
    notifications: Array.isArray(notifications) ? notifications : defaults.notifications,
    companySettings: companySettings?.companyName ? companySettings : defaults.companySettings,
    announcements: Array.isArray(announcements) ? announcements : defaults.announcements,
    activityLogs: Array.isArray(activityLogs) ? activityLogs : defaults.activityLogs,
    employeePrefs: employeePrefs ?? defaults.employeePrefs,
    projects: Array.isArray(projects) ? projects : [],
  };
}

export function resetDemoStorage(): PersistedEmsBundle {
  const fresh = buildFreshDemoBundle();
  saveAllBundle(fresh);
  return fresh;
}

export function loadStoredSession(): UserAccount | null {
  try {
    const localRaw = window.localStorage.getItem(EMS_STORAGE_KEYS.CURRENT_USER);
    if (localRaw) {
      return JSON.parse(localRaw) as UserAccount;
    }
    const sessionRaw = window.sessionStorage.getItem(EMS_STORAGE_KEYS.CURRENT_USER);
    if (sessionRaw) {
      return JSON.parse(sessionRaw) as UserAccount;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistSession(user: UserAccount | null, rememberMe: boolean): void {
  try {
    window.localStorage.removeItem(EMS_STORAGE_KEYS.CURRENT_USER);
    window.sessionStorage.removeItem(EMS_STORAGE_KEYS.CURRENT_USER);
    if (!user) return;
    if (rememberMe) {
      window.localStorage.setItem(EMS_STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      window.sessionStorage.setItem(EMS_STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    }
  } catch {
    // ignore storage errors
  }
}
