import { CompanySettings, Employee, LeaveRequest, LeaveType } from '../types/ems';
import { calculateInclusiveDays, generateId, getTodayDateStr } from './helpers';

export function generateNextLeaveCode(existing: LeaveRequest[]): string {
  const year = new Date().getFullYear();
  let maxNum = 100;
  for (const item of existing) {
    const match = item.requestCode.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `LV-${year}-${maxNum + 1}`;
}

export function hasOverlappingLeave(
  employeeId: string,
  startDate: string,
  endDate: string,
  existingRequests: LeaveRequest[],
  excludeLeaveId?: string
): LeaveRequest | undefined {
  return existingRequests.find((req) => {
    if (req.employeeId !== employeeId) return false;
    if (excludeLeaveId && req.id === excludeLeaveId) return false;
    if (req.status === 'Rejected') return false;
    return startDate <= req.endDate && endDate >= req.startDate;
  });
}

export function validateLeaveApplication(params: {
  employee: Employee;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  existingRequests: LeaveRequest[];
  settings: CompanySettings;
  excludeLeaveId?: string;
}): { ok: true; totalDays: number } | { ok: false; error: string } {
  const { employee, startDate, endDate, reason, existingRequests, settings, excludeLeaveId } = params;

  if (!startDate || !endDate) {
    return { ok: false, error: 'Please select both Start Date and End Date.' };
  }

  if (endDate < startDate) {
    return { ok: false, error: 'End Date cannot be earlier than Start Date.' };
  }

  const today = getTodayDateStr();
  if (!settings.allowPastDateLeave && startDate < today) {
    return {
      ok: false,
      error: 'Past-date leave applications are currently disabled by company policy.',
    };
  }

  if (!reason.trim() || reason.trim().length < 5) {
    return { ok: false, error: 'Please provide a clear reason (at least 5 characters).' };
  }

  const overlap = hasOverlappingLeave(employee.id, startDate, endDate, existingRequests, excludeLeaveId);
  if (overlap) {
    return {
      ok: false,
      error: `Selected dates overlap with existing request ${overlap.requestCode} (${overlap.startDate} to ${overlap.endDate}).`,
    };
  }

  const totalDays = calculateInclusiveDays(startDate, endDate);
  if (totalDays <= 0) {
    return { ok: false, error: 'Calculated leave duration must be at least 1 day.' };
  }

  return { ok: true, totalDays };
}

export function createLeaveRequestObject(params: {
  employee: Employee;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  existingRequests: LeaveRequest[];
  documentName?: string;
  documentDataUrl?: string;
  documentType?: string;
}): LeaveRequest {
  return {
    id: generateId('lv'),
    requestCode: generateNextLeaveCode(params.existingRequests),
    employeeId: params.employee.id,
    employeeCode: params.employee.employeeCode,
    employeeName: params.employee.fullName,
    department: params.employee.department,
    leaveType: params.leaveType,
    startDate: params.startDate,
    endDate: params.endDate,
    totalDays: params.totalDays,
    reason: params.reason.trim(),
    documentName: params.documentName,
    documentDataUrl: params.documentDataUrl,
    documentType: params.documentType,
    status: 'Pending',
    paymentStatus: 'Not Applicable',
    requestDate: getTodayDateStr(),
  };
}
