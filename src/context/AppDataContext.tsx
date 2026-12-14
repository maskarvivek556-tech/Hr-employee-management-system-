import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityLog,
  Announcement,
  AppNotification,
  AttendanceRecord,
  AttendanceStatus,
  CompanySettings,
  Employee,
  EmployeePersonalNote,
  EmployeePreferences,
  LeaveRequest,
  LeaveType,
  PaymentStatus,
  UserAccount,
  Project,
} from '../types/ems';
import {
  EMS_STORAGE_KEYS,
  PersistedEmsBundle,
  initializeOrLoadStorage,
  resetDemoStorage,
  safeWriteStorage,
} from '../lib/storage';
import { hashDemoPassword } from '../lib/auth';
import {
  generateId,
  generateNextEmployeeCode,
  getDateRangeList,
  getTodayDateStr,
} from '../lib/helpers';
import { buildNotification } from '../lib/notifications';
import { performEmployeeCheckIn, performEmployeeCheckOut } from '../lib/attendance';
import { createLeaveRequestObject, validateLeaveApplication } from '../lib/leave';
import { useAuth } from './AuthContext';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

export interface AddEmployeeInput {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  gender: Employee['gender'];
  dateOfBirth: string;
  address: string;
  department: string;
  designation: string;
  joiningDate: string;
  employmentType: Employee['employmentType'];
  employmentStatus: Employee['employmentStatus'];
  salary: number;
  profilePhoto: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
}

interface AppDataContextValue {
  isReady: boolean;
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
  toasts: ToastMessage[];
  showToast: (text: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;

  // Employee CRUD
  addEmployee: (input: AddEmployeeInput) => { ok: true; employee: Employee } | { ok: false; error: string };
  updateEmployee: (employeeId: string, updates: Partial<Employee>) => { ok: true } | { ok: false; error: string };
  deleteEmployee: (employeeId: string) => void;

  // Employee personal work notes CRUD
  savePersonalNote: (employeeId: string, note: Omit<EmployeePersonalNote, 'updatedAt'>) => void;
  deletePersonalNote: (employeeId: string, noteId: string) => void;

  // Attendance
  employeeCheckIn: (employee: Employee, photoDataUrl: string, note?: string) => { ok: true } | { ok: false; error: string };
  employeeCheckOut: (employee: Employee, photoDataUrl: string, note?: string) => { ok: true } | { ok: false; error: string };
  updateTodayShiftNote: (employeeId: string, note: string) => { ok: true } | { ok: false; error: string };
  adminSaveAttendanceRecord: (record: Omit<AttendanceRecord, 'id' | 'updatedAt'> & { id?: string }) => void;
  adminDeleteAttendanceRecord: (recordId: string) => void;

  // Leaves
  submitLeaveRequest: (params: {
    employee: Employee;
    leaveType: LeaveType;
    startDate: string;
    endDate: string;
    reason: string;
    documentName?: string;
    documentDataUrl?: string;
    documentType?: string;
  }) => { ok: true; request: LeaveRequest } | { ok: false; error: string };
  updatePendingLeaveRequest: (
    requestId: string,
    employee: Employee,
    updates: {
      leaveType: LeaveType;
      startDate: string;
      endDate: string;
      reason: string;
    }
  ) => { ok: true } | { ok: false; error: string };
  cancelLeaveRequest: (requestId: string) => void;
  reviewLeaveRequest: (params: {
    requestId: string;
    decision: 'Approved' | 'Rejected';
    paymentStatus: PaymentStatus;
    adminRemark: string;
    reviewerName: string;
  }) => { ok: true } | { ok: false; error: string };

  // Notifications
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: (role: 'admin' | 'employee', employeeId?: string) => void;
  clearNotificationsForUser: (role: 'admin' | 'employee', employeeId?: string) => void;

  // Settings & Announcements
  updateCompanySettings: (updates: Partial<CompanySettings>) => void;
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'publishedAt'>) => void;
  deleteAnnouncement: (annId: string) => void;
  updateEmployeePrefs: (prefs: Partial<EmployeePreferences>) => void;
  saveProject: (project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>, projectId?: string) => void;
  deleteProject: (projectId: string) => void;
  resetAllDemoData: () => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, refreshSessionUser } = useAuth();
  const [bundle, setBundle] = useState<PersistedEmsBundle>(() => initializeOrLoadStorage());
  const [isReady, setIsReady] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    setBundle(initializeOrLoadStorage());
    setIsReady(true);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const updateAndPersist = useCallback(
    (updater: (prev: PersistedEmsBundle) => PersistedEmsBundle) => {
      setBundle((prev) => {
        const next = updater(prev);
        safeWriteStorage(EMS_STORAGE_KEYS.USERS, next.users);
        safeWriteStorage(EMS_STORAGE_KEYS.EMPLOYEES, next.employees);
        safeWriteStorage(EMS_STORAGE_KEYS.ATTENDANCE, next.attendance);
        safeWriteStorage(EMS_STORAGE_KEYS.LEAVE_REQUESTS, next.leaveRequests);
        safeWriteStorage(EMS_STORAGE_KEYS.NOTIFICATIONS, next.notifications);
        safeWriteStorage(EMS_STORAGE_KEYS.COMPANY_SETTINGS, next.companySettings);
        safeWriteStorage(EMS_STORAGE_KEYS.ANNOUNCEMENTS, next.announcements);
        safeWriteStorage(EMS_STORAGE_KEYS.ACTIVITY_LOGS, next.activityLogs);
        safeWriteStorage(EMS_STORAGE_KEYS.EMPLOYEE_PREFS, next.employeePrefs);
        safeWriteStorage(EMS_STORAGE_KEYS.PROJECTS, next.projects);
        safeWriteStorage(EMS_STORAGE_KEYS.INITIALIZED, true);
        return next;
      });
    },
    []
  );

  const addEmployee = useCallback(
    (input: AddEmployeeInput) => {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (bundle.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
        return { ok: false as const, error: 'An account with this email address already exists.' };
      }

      const now = new Date().toISOString();
      const empId = generateId('emp');
      const employeeCode = generateNextEmployeeCode(bundle.employees);

      const newEmployee: Employee = {
        id: empId,
        employeeCode,
        fullName: input.fullName.trim(),
        email: normalizedEmail,
        phone: input.phone.trim(),
        gender: input.gender,
        dateOfBirth: input.dateOfBirth,
        address: input.address.trim(),
        department: input.department,
        designation: input.designation.trim(),
        joiningDate: input.joiningDate,
        employmentType: input.employmentType,
        employmentStatus: input.employmentStatus,
        salary: Number(input.salary) || 0,
        profilePhoto: input.profilePhoto || '',
        emergencyContactName: input.emergencyContactName.trim(),
        emergencyContactPhone: input.emergencyContactPhone.trim(),
        emergencyContactRelation: input.emergencyContactRelation.trim(),
        paidLeaveBalance: bundle.companySettings.defaultPaidLeaveAllowance || 18,
        workNotes: [],
        createdAt: now,
        updatedAt: now,
      };

      const newUser: UserAccount = {
        id: generateId('usr'),
        employeeId: empId,
        email: normalizedEmail,
        name: newEmployee.fullName,
        role: 'employee',
        passwordHash: hashDemoPassword(input.password),
        avatar: newEmployee.profilePhoto,
        createdAt: now,
      };

      const adminNotif = buildNotification({
        recipientRole: 'admin',
        title: 'Employee Added Successfully',
        message: `${newEmployee.fullName} (${newEmployee.employeeCode}) joined ${newEmployee.department}.`,
        type: 'success',
        link: '/admin/employees',
      });

      const empNotif = buildNotification({
        recipientRole: 'employee',
        recipientEmployeeId: empId,
        title: `Welcome to ${bundle.companySettings.companyName}`,
        message: 'Your employee profile is active. Complete your emergency contact and review company policies.',
        type: 'info',
        link: '/employee/profile',
      });

      const log: ActivityLog = {
        id: generateId('act'),
        actorName: currentUser?.name || 'Admin',
        action: 'Added Employee',
        detail: `${newEmployee.fullName} · ${newEmployee.designation} (${newEmployee.department})`,
        timestamp: now,
      };

      updateAndPersist((prev) => ({
        ...prev,
        employees: [newEmployee, ...prev.employees],
        users: [...prev.users, newUser],
        notifications: [adminNotif, empNotif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs.slice(0, 29)],
      }));

      return { ok: true as const, employee: newEmployee };
    },
    [bundle.companySettings.companyName, bundle.companySettings.defaultPaidLeaveAllowance, bundle.employees, bundle.users, currentUser?.name, updateAndPersist]
  );

  const updateEmployee = useCallback(
    (employeeId: string, updates: Partial<Employee>) => {
      const target = bundle.employees.find((e) => e.id === employeeId);
      if (!target) {
        return { ok: false as const, error: 'Employee record not found.' };
      }

      if (updates.email && updates.email.trim().toLowerCase() !== target.email.toLowerCase()) {
        const nextEmail = updates.email.trim().toLowerCase();
        if (bundle.users.some((u) => u.employeeId !== employeeId && u.email.toLowerCase() === nextEmail)) {
          return { ok: false as const, error: 'Email address is already assigned to another user.' };
        }
      }

      const now = new Date().toISOString();
      const merged: Employee = {
        ...target,
        ...updates,
        updatedAt: now,
      };

      let updatedSessionUser: UserAccount | null = null;

      updateAndPersist((prev) => {
        const nextUsers = prev.users.map((u) => {
          if (u.employeeId !== employeeId) return u;
          const nextU: UserAccount = {
            ...u,
            name: merged.fullName,
            email: merged.email,
            avatar: merged.profilePhoto,
          };
          if (currentUser?.id === u.id) {
            updatedSessionUser = nextU;
          }
          return nextU;
        });

        const nextAttendance = prev.attendance.map((a) =>
          a.employeeId === employeeId
            ? { ...a, employeeName: merged.fullName, department: merged.department }
            : a
        );

        const nextLeaves = prev.leaveRequests.map((l) =>
          l.employeeId === employeeId
            ? { ...l, employeeName: merged.fullName, department: merged.department }
            : l
        );

        const notif = buildNotification({
          recipientRole: 'employee',
          recipientEmployeeId: employeeId,
          title: 'Profile Updated Successfully',
          message: 'Your employee profile details were saved and synchronized.',
          type: 'success',
          link: '/employee/profile',
        });

        return {
          ...prev,
          employees: prev.employees.map((e) => (e.id === employeeId ? merged : e)),
          users: nextUsers,
          attendance: nextAttendance,
          leaveRequests: nextLeaves,
          notifications: [notif, ...prev.notifications],
        };
      });

      if (updatedSessionUser) {
        refreshSessionUser(updatedSessionUser);
      }

      return { ok: true as const };
    },
    [bundle.employees, bundle.users, currentUser?.id, refreshSessionUser, updateAndPersist]
  );

  const deleteEmployee = useCallback(
    (employeeId: string) => {
      const target = bundle.employees.find((e) => e.id === employeeId);
      const now = new Date().toISOString();
      updateAndPersist((prev) => {
        const log: ActivityLog = {
          id: generateId('act'),
          actorName: currentUser?.name || 'Admin',
          action: 'Removed Employee',
          detail: target ? `${target.fullName} (${target.employeeCode})` : employeeId,
          timestamp: now,
        };
        return {
          ...prev,
          employees: prev.employees.filter((e) => e.id !== employeeId),
          users: prev.users.filter((u) => u.employeeId !== employeeId),
          attendance: prev.attendance.filter((a) => a.employeeId !== employeeId),
          leaveRequests: prev.leaveRequests.filter((l) => l.employeeId !== employeeId),
          projects: prev.projects.map((project) => ({
            ...project,
            employeeIds: project.employeeIds.filter((id) => id !== employeeId),
            managerId: project.managerId === employeeId ? '' : project.managerId,
          })),
          notifications: prev.notifications.filter((n) => n.recipientEmployeeId !== employeeId),
          activityLogs: [log, ...prev.activityLogs.slice(0, 29)],
        };
      });
    },
    [bundle.employees, currentUser?.name, updateAndPersist]
  );

  const savePersonalNote = useCallback(
    (employeeId: string, note: Omit<EmployeePersonalNote, 'updatedAt'>) => {
      const now = new Date().toISOString();
      updateAndPersist((prev) => ({
        ...prev,
        employees: prev.employees.map((emp) => {
          if (emp.id !== employeeId) return emp;
          const existingIdx = (emp.workNotes || []).findIndex((n) => n.id === note.id);
          const nextNote: EmployeePersonalNote = { ...note, updatedAt: now };
          const nextNotes =
            existingIdx >= 0
              ? emp.workNotes.map((n, idx) => (idx === existingIdx ? nextNote : n))
              : [nextNote, ...(emp.workNotes || [])];
          return { ...emp, workNotes: nextNotes, updatedAt: now };
        }),
      }));
    },
    [updateAndPersist]
  );

  const deletePersonalNote = useCallback(
    (employeeId: string, noteId: string) => {
      const now = new Date().toISOString();
      updateAndPersist((prev) => ({
        ...prev,
        employees: prev.employees.map((emp) =>
          emp.id === employeeId
            ? { ...emp, workNotes: (emp.workNotes || []).filter((n) => n.id !== noteId), updatedAt: now }
            : emp
        ),
      }));
    },
    [updateAndPersist]
  );

  const employeeCheckIn = useCallback(
    (employee: Employee, photoDataUrl: string, note?: string) => {
      const res = performEmployeeCheckIn({
        employee,
        records: bundle.attendance,
        settings: bundle.companySettings,
        photoDataUrl,
        note,
      });

      if (!res.ok) return res;

      const record = res.record;
      const adminNotif = buildNotification({
        recipientRole: 'admin',
        title: 'Attendance Check-In',
        message: `${employee.fullName} checked in (${record.status}) with live photo verification.`,
        type: record.status === 'Late' ? 'warning' : 'info',
        link: '/admin/attendance',
      });

      const log: ActivityLog = {
        id: generateId('act'),
        actorName: employee.fullName,
        action: 'Checked In',
        detail: `${employee.department} · ${record.status} (Live photo verified)`,
        timestamp: record.updatedAt,
      };

      updateAndPersist((prev) => {
        const idx = prev.attendance.findIndex(
          (a) => a.employeeId === employee.id && a.date === record.date
        );
        const nextAttendance =
          idx >= 0
            ? prev.attendance.map((a, i) => (i === idx ? record : a))
            : [record, ...prev.attendance];
        return {
          ...prev,
          attendance: nextAttendance,
          notifications: [adminNotif, ...prev.notifications],
          activityLogs: [log, ...prev.activityLogs.slice(0, 29)],
        };
      });

      return { ok: true as const };
    },
    [bundle.attendance, bundle.companySettings, updateAndPersist]
  );

  const employeeCheckOut = useCallback(
    (employee: Employee, photoDataUrl: string, note?: string) => {
      const res = performEmployeeCheckOut({
        employee,
        records: bundle.attendance,
        settings: bundle.companySettings,
        photoDataUrl,
        note,
      });

      if (!res.ok) return res;

      const record = res.record;
      const adminNotif = buildNotification({
        recipientRole: 'admin',
        title: 'Attendance Check-Out',
        message: `${employee.fullName} checked out (${record.totalHours}h logged).`,
        type: 'info',
        link: '/admin/attendance',
      });

      const log: ActivityLog = {
        id: generateId('act'),
        actorName: employee.fullName,
        action: 'Checked Out',
        detail: `${record.totalHours} hrs total · ${record.status}`,
        timestamp: record.updatedAt,
      };

      updateAndPersist((prev) => ({
        ...prev,
        attendance: prev.attendance.map((a) => (a.id === record.id ? record : a)),
        notifications: [adminNotif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs.slice(0, 29)],
      }));

      return { ok: true as const };
    },
    [bundle.attendance, bundle.companySettings, updateAndPersist]
  );

  const updateTodayShiftNote = useCallback(
    (employeeId: string, note: string) => {
      const today = getTodayDateStr();
      const target = bundle.attendance.find((a) => a.employeeId === employeeId && a.date === today);
      if (!target) {
        return { ok: false as const, error: 'Check in first to attach a shift note.' };
      }
      if (target.checkOutTime) {
        return { ok: false as const, error: 'Completed attendance records cannot be modified after Check Out.' };
      }
      const now = new Date().toISOString();
      updateAndPersist((prev) => ({
        ...prev,
        attendance: prev.attendance.map((a) =>
          a.id === target.id ? { ...a, note: note.trim(), updatedAt: now } : a
        ),
      }));
      return { ok: true as const };
    },
    [bundle.attendance, updateAndPersist]
  );

  const adminSaveAttendanceRecord = useCallback(
    (record: Omit<AttendanceRecord, 'id' | 'updatedAt'> & { id?: string }) => {
      const now = new Date().toISOString();
      updateAndPersist((prev) => {
        const existingIdx = prev.attendance.findIndex(
          (a) =>
            (record.id && a.id === record.id) ||
            (a.employeeId === record.employeeId && a.date === record.date)
        );
        const finalRecord: AttendanceRecord = {
          ...record,
          id: existingIdx >= 0 ? prev.attendance[existingIdx].id : generateId('att'),
          checkInPhoto: existingIdx >= 0 ? record.checkInPhoto ?? prev.attendance[existingIdx].checkInPhoto : record.checkInPhoto,
          checkOutPhoto: existingIdx >= 0 ? record.checkOutPhoto ?? prev.attendance[existingIdx].checkOutPhoto : record.checkOutPhoto,
          correctedByAdmin: true,
          updatedAt: now,
        };
        const nextAttendance =
          existingIdx >= 0
            ? prev.attendance.map((a, i) => (i === existingIdx ? finalRecord : a))
            : [finalRecord, ...prev.attendance];

        const notif = buildNotification({
          recipientRole: 'employee',
          recipientEmployeeId: record.employeeId,
          title: 'Attendance Record Updated',
          message: `Admin updated your attendance status for ${record.date} to ${record.status}.`,
          type: 'info',
          link: '/employee/attendance',
        });

        const log: ActivityLog = {
          id: generateId('act'),
          actorName: currentUser?.name || 'Admin',
          action: 'Corrected Attendance',
          detail: `${record.employeeName} · ${record.date} → ${record.status}`,
          timestamp: now,
        };

        return {
          ...prev,
          attendance: nextAttendance,
          notifications: [notif, ...prev.notifications],
          activityLogs: [log, ...prev.activityLogs.slice(0, 29)],
        };
      });
    },
    [currentUser?.name, updateAndPersist]
  );

  const adminDeleteAttendanceRecord = useCallback(
    (recordId: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        attendance: prev.attendance.filter((a) => a.id !== recordId),
      }));
    },
    [updateAndPersist]
  );

  const submitLeaveRequest = useCallback(
    (params: {
      employee: Employee;
      leaveType: LeaveType;
      startDate: string;
      endDate: string;
      reason: string;
      documentName?: string;
      documentDataUrl?: string;
      documentType?: string;
    }) => {
      const check = validateLeaveApplication({
        employee: params.employee,
        leaveType: params.leaveType,
        startDate: params.startDate,
        endDate: params.endDate,
        reason: params.reason,
        existingRequests: bundle.leaveRequests,
        settings: bundle.companySettings,
      });
      if (!check.ok) return check;

      const req = createLeaveRequestObject({
        ...params,
        totalDays: check.totalDays,
        existingRequests: bundle.leaveRequests,
      });

      const adminNotif = buildNotification({
        recipientRole: 'admin',
        title: 'New Leave Request',
        message: `${params.employee.fullName} requested ${req.totalDays} day(s) of ${req.leaveType} (${req.requestCode}).`,
        type: 'warning',
        link: '/admin/leaves',
      });

      const empNotif = buildNotification({
        recipientRole: 'employee',
        recipientEmployeeId: params.employee.id,
        title: 'Leave Request Submitted',
        message: `Your request ${req.requestCode} for ${req.startDate} to ${req.endDate} has been submitted for approval.`,
        type: 'info',
        link: '/employee/leave-history',
      });

      const log: ActivityLog = {
        id: generateId('act'),
        actorName: params.employee.fullName,
        action: 'Submitted Leave Request',
        detail: `${req.leaveType} (${req.totalDays}d) · ${req.requestCode}`,
        timestamp: new Date().toISOString(),
      };

      updateAndPersist((prev) => ({
        ...prev,
        leaveRequests: [req, ...prev.leaveRequests],
        notifications: [adminNotif, empNotif, ...prev.notifications],
        activityLogs: [log, ...prev.activityLogs.slice(0, 29)],
      }));

      return { ok: true as const, request: req };
    },
    [bundle.companySettings, bundle.leaveRequests, updateAndPersist]
  );

  const updatePendingLeaveRequest = useCallback(
    (
      requestId: string,
      employee: Employee,
      updates: { leaveType: LeaveType; startDate: string; endDate: string; reason: string }
    ) => {
      const existing = bundle.leaveRequests.find((l) => l.id === requestId);
      if (!existing || existing.status !== 'Pending') {
        return { ok: false as const, error: 'Only pending leave requests can be edited.' };
      }

      const check = validateLeaveApplication({
        employee,
        leaveType: updates.leaveType,
        startDate: updates.startDate,
        endDate: updates.endDate,
        reason: updates.reason,
        existingRequests: bundle.leaveRequests,
        settings: bundle.companySettings,
        excludeLeaveId: requestId,
      });
      if (!check.ok) return check;

      updateAndPersist((prev) => ({
        ...prev,
        leaveRequests: prev.leaveRequests.map((l) =>
          l.id === requestId
            ? {
                ...l,
                leaveType: updates.leaveType,
                startDate: updates.startDate,
                endDate: updates.endDate,
                totalDays: check.totalDays,
                reason: updates.reason.trim(),
              }
            : l
        ),
      }));
      return { ok: true as const };
    },
    [bundle.companySettings, bundle.leaveRequests, updateAndPersist]
  );

  const cancelLeaveRequest = useCallback(
    (requestId: string) => {
      const target = bundle.leaveRequests.find((l) => l.id === requestId);
      updateAndPersist((prev) => {
        const nextNotifs = target
          ? [
              buildNotification({
                recipientRole: 'admin',
                title: 'Leave Request Cancelled',
                message: `${target.employeeName} cancelled pending request ${target.requestCode}.`,
                type: 'info',
                link: '/admin/leaves',
              }),
              ...prev.notifications,
            ]
          : prev.notifications;
        return {
          ...prev,
          leaveRequests: prev.leaveRequests.filter((l) => l.id !== requestId),
          notifications: nextNotifs,
        };
      });
    },
    [bundle.leaveRequests, updateAndPersist]
  );

  const reviewLeaveRequest = useCallback(
    (params: {
      requestId: string;
      decision: 'Approved' | 'Rejected';
      paymentStatus: PaymentStatus;
      adminRemark: string;
      reviewerName: string;
    }) => {
      const target = bundle.leaveRequests.find((l) => l.id === params.requestId);
      if (!target) {
        return { ok: false as const, error: 'Leave request not found.' };
      }
      if (target.status !== 'Pending') {
        return { ok: false as const, error: 'This leave request has already been reviewed.' };
      }
      if (params.decision === 'Approved' && params.paymentStatus !== 'Paid' && params.paymentStatus !== 'Unpaid') {
        return { ok: false as const, error: 'Please select Paid or Unpaid classification before approving.' };
      }

      const now = new Date().toISOString();
      const finalPaymentStatus: PaymentStatus =
        params.decision === 'Approved' ? params.paymentStatus : 'Not Applicable';

      updateAndPersist((prev) => {
        const nextLeaves = prev.leaveRequests.map((l) =>
          l.id === target.id
            ? {
                ...l,
                status: params.decision,
                paymentStatus: finalPaymentStatus,
                adminRemark: params.adminRemark.trim() || undefined,
                reviewedAt: now,
                reviewedBy: params.reviewerName,
              }
            : l
        );

        let nextAttendance = [...prev.attendance];
        let nextEmployees = [...prev.employees];

        if (params.decision === 'Approved') {
          const dates = getDateRangeList(target.startDate, target.endDate);
          dates.forEach((dateStr) => {
            const idx = nextAttendance.findIndex(
              (a) => a.employeeId === target.employeeId && a.date === dateStr
            );
            const leaveAttendance: AttendanceRecord = {
              id: idx >= 0 ? nextAttendance[idx].id : generateId('att'),
              employeeId: target.employeeId,
              employeeCode: target.employeeCode,
              employeeName: target.employeeName,
              department: target.department,
              date: dateStr,
              checkInTime: null,
              checkOutTime: null,
              totalHours: 0,
              status: 'On Leave' as AttendanceStatus,
              note: `Approved ${finalPaymentStatus} ${target.leaveType} (${target.requestCode})`,
              updatedAt: now,
            };
            if (idx >= 0) {
              nextAttendance[idx] = leaveAttendance;
            } else {
              nextAttendance = [leaveAttendance, ...nextAttendance];
            }
          });

          const today = getTodayDateStr();
          const coversToday = target.startDate <= today && target.endDate >= today;

          nextEmployees = nextEmployees.map((emp) => {
            if (emp.id !== target.employeeId) return emp;
            const nextBalance =
              finalPaymentStatus === 'Paid'
                ? Math.max(0, emp.paidLeaveBalance - target.totalDays)
                : emp.paidLeaveBalance;
            return {
              ...emp,
              paidLeaveBalance: nextBalance,
              employmentStatus: coversToday ? 'On Leave' : emp.employmentStatus,
              updatedAt: now,
            };
          });
        }

        const empNotif = buildNotification({
          recipientRole: 'employee',
          recipientEmployeeId: target.employeeId,
          title:
            params.decision === 'Approved'
              ? `Leave Approved (${finalPaymentStatus})`
              : 'Leave Request Rejected',
          message:
            params.decision === 'Approved'
              ? `Your ${target.leaveType} (${target.requestCode}) was approved as ${finalPaymentStatus}.${
                  params.adminRemark.trim() ? ` Remark: ${params.adminRemark.trim()}` : ''
                }`
              : `Your ${target.leaveType} (${target.requestCode}) was rejected.${
                  params.adminRemark.trim() ? ` Remark: ${params.adminRemark.trim()}` : ''
                }`,
          type: params.decision === 'Approved' ? 'success' : 'danger',
          link: '/employee/leave-history',
        });

        const log: ActivityLog = {
          id: generateId('act'),
          actorName: params.reviewerName,
          action: `${params.decision} Leave`,
          detail: `${target.employeeName} · ${target.requestCode}${
            params.decision === 'Approved' ? ` (${finalPaymentStatus})` : ''
          }`,
          timestamp: now,
        };

        return {
          ...prev,
          leaveRequests: nextLeaves,
          attendance: nextAttendance,
          employees: nextEmployees,
          notifications: [empNotif, ...prev.notifications],
          activityLogs: [log, ...prev.activityLogs.slice(0, 29)],
        };
      });

      return { ok: true as const };
    },
    [bundle.leaveRequests, updateAndPersist]
  );

  const saveProject = useCallback(
    (input: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>, projectId?: string) => {
      const now = new Date().toISOString();
      updateAndPersist((prev) => {
        if (projectId) {
          return { ...prev, projects: prev.projects.map((project) =>
            project.id === projectId ? { ...project, ...input, updatedAt: now } : project
          ) };
        }
        const project: Project = { ...input, id: generateId('prj'), createdAt: now, updatedAt: now };
        return { ...prev, projects: [project, ...prev.projects] };
      });
      showToast(projectId ? 'Project updated successfully.' : 'Project created successfully.');
    },
    [showToast, updateAndPersist]
  );

  const deleteProject = useCallback((projectId: string) => {
    updateAndPersist((prev) => ({ ...prev, projects: prev.projects.filter((project) => project.id !== projectId) }));
    showToast('Project deleted successfully.');
  }, [showToast, updateAndPersist]);

  const markNotificationRead = useCallback(
    (notifId: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
      }));
    },
    [updateAndPersist]
  );

  const markAllNotificationsRead = useCallback(
    (role: 'admin' | 'employee', employeeId?: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => {
          const matches =
            role === 'admin'
              ? n.recipientRole === 'admin'
              : n.recipientRole === 'employee' && (!n.recipientEmployeeId || n.recipientEmployeeId === employeeId);
          return matches ? { ...n, read: true } : n;
        }),
      }));
    },
    [updateAndPersist]
  );

  const clearNotificationsForUser = useCallback(
    (role: 'admin' | 'employee', employeeId?: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        notifications: prev.notifications.filter((n) => {
          const matches =
            role === 'admin'
              ? n.recipientRole === 'admin'
              : n.recipientRole === 'employee' && (!n.recipientEmployeeId || n.recipientEmployeeId === employeeId);
          return !matches;
        }),
      }));
    },
    [updateAndPersist]
  );

  const updateCompanySettings = useCallback(
    (updates: Partial<CompanySettings>) => {
      updateAndPersist((prev) => ({
        ...prev,
        companySettings: { ...prev.companySettings, ...updates },
      }));
    },
    [updateAndPersist]
  );

  const addAnnouncement = useCallback(
    (ann: Omit<Announcement, 'id' | 'publishedAt'>) => {
      const nextAnn: Announcement = {
        ...ann,
        id: generateId('ann'),
        publishedAt: getTodayDateStr(),
      };
      updateAndPersist((prev) => ({
        ...prev,
        announcements: [nextAnn, ...prev.announcements],
      }));
    },
    [updateAndPersist]
  );

  const deleteAnnouncement = useCallback(
    (annId: string) => {
      updateAndPersist((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== annId),
      }));
    },
    [updateAndPersist]
  );

  const updateEmployeePrefs = useCallback(
    (prefs: Partial<EmployeePreferences>) => {
      updateAndPersist((prev) => ({
        ...prev,
        employeePrefs: { ...prev.employeePrefs, ...prefs },
      }));
    },
    [updateAndPersist]
  );

  const resetAllDemoData = useCallback(() => {
    const fresh = resetDemoStorage();
    setBundle(fresh);
    if (currentUser) {
      const matchingUser = fresh.users.find((u) => u.email.toLowerCase() === currentUser.email.toLowerCase());
      if (matchingUser) {
        refreshSessionUser(matchingUser);
      }
    }
  }, [currentUser, refreshSessionUser]);

  return (
    <AppDataContext.Provider
      value={{
        isReady,
        users: bundle.users,
        employees: bundle.employees,
        attendance: bundle.attendance,
        leaveRequests: bundle.leaveRequests,
        notifications: bundle.notifications,
        companySettings: bundle.companySettings,
        announcements: bundle.announcements,
        activityLogs: bundle.activityLogs,
        employeePrefs: bundle.employeePrefs,
        projects: bundle.projects,
        toasts,
        showToast,
        dismissToast,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        savePersonalNote,
        deletePersonalNote,
        employeeCheckIn,
        employeeCheckOut,
        updateTodayShiftNote,
        adminSaveAttendanceRecord,
        adminDeleteAttendanceRecord,
        submitLeaveRequest,
        updatePendingLeaveRequest,
        cancelLeaveRequest,
        reviewLeaveRequest,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotificationsForUser,
        updateCompanySettings,
        addAnnouncement,
        deleteAnnouncement,
        updateEmployeePrefs,
        saveProject,
        deleteProject,
        resetAllDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return ctx;
}
