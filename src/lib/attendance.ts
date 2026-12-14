import { AttendanceRecord, AttendanceStatus, CompanySettings, Employee } from '../types/ems';
import { calculateHoursBetween, generateId, getOffsetDateStr, getTodayDateStr } from './helpers';

export function determineCheckInStatus(checkInIso: string, settings: CompanySettings): AttendanceStatus {
  const dt = new Date(checkInIso);
  const [startH, startM] = (settings.workStartTime || '09:00').split(':').map(Number);
  const cutoffMinutes = (startH || 9) * 60 + (startM || 0) + (settings.lateThresholdMinutes || 15);
  const currentMinutes = dt.getHours() * 60 + dt.getMinutes();
  return currentMinutes > cutoffMinutes ? 'Late' : 'Present';
}

export function performEmployeeCheckIn(params: {
  employee: Employee;
  records: AttendanceRecord[];
  settings: CompanySettings;
  photoDataUrl: string;
  note?: string;
}): { ok: true; record: AttendanceRecord } | { ok: false; error: string } {
  const { employee, records, settings, photoDataUrl, note } = params;

  if (!photoDataUrl || !photoDataUrl.startsWith('data:image/')) {
    return {
      ok: false,
      error: 'A live camera verification photo is required to complete Check In.',
    };
  }

  const today = getTodayDateStr();
  const existing = records.find((r) => r.employeeId === employee.id && r.date === today);

  if (existing) {
    if (existing.status === 'On Leave') {
      return { ok: false, error: 'You are currently marked On Leave for today.' };
    }
    if (existing.checkInTime) {
      return { ok: false, error: 'You have already checked in today. Only one check-in per day is permitted.' };
    }
  }

  const nowIso = new Date().toISOString();
  const status = determineCheckInStatus(nowIso, settings);

  const record: AttendanceRecord = {
    id: existing ? existing.id : generateId('att'),
    employeeId: employee.id,
    employeeCode: employee.employeeCode,
    employeeName: employee.fullName,
    department: employee.department,
    date: today,
    checkInTime: nowIso,
    checkOutTime: null,
    totalHours: 0,
    status,
    checkInPhoto: photoDataUrl,
    note: note?.trim() || undefined,
    updatedAt: nowIso,
  };

  return { ok: true, record };
}

export function performEmployeeCheckOut(params: {
  employee: Employee;
  records: AttendanceRecord[];
  settings: CompanySettings;
  photoDataUrl: string;
  note?: string;
}): { ok: true; record: AttendanceRecord } | { ok: false; error: string } {
  const { employee, records, settings, photoDataUrl, note } = params;

  if (!photoDataUrl || !photoDataUrl.startsWith('data:image/')) {
    return {
      ok: false,
      error: 'A live camera verification photo is required to complete Check Out.',
    };
  }

  const today = getTodayDateStr();
  const existing = records.find((r) => r.employeeId === employee.id && r.date === today);

  if (!existing || !existing.checkInTime) {
    return { ok: false, error: 'You must check in before checking out.' };
  }

  if (existing.checkOutTime) {
    return {
      ok: false,
      error: 'You have already checked out today. Completed attendance cannot be modified.',
    };
  }

  const nowIso = new Date().toISOString();
  if (new Date(nowIso).getTime() <= new Date(existing.checkInTime).getTime()) {
    return { ok: false, error: 'Check-out time must be strictly later than check-in time.' };
  }

  const totalHours = calculateHoursBetween(existing.checkInTime, nowIso);
  let finalStatus: AttendanceStatus = existing.status;
  if (totalHours > 0 && totalHours < (settings.halfDayHours || 4)) {
    finalStatus = 'Half Day';
  }

  const updated: AttendanceRecord = {
    ...existing,
    checkOutTime: nowIso,
    totalHours,
    status: finalStatus,
    checkOutPhoto: photoDataUrl,
    note: note?.trim() ? note.trim() : existing.note,
    updatedAt: nowIso,
  };

  return { ok: true, record: updated };
}

export function buildWeeklyAttendanceSeries(
  records: AttendanceRecord[],
  totalEmployees: number
): { label: string; date: string; present: number; late: number; absent: number; leave: number }[] {
  const series = [];
  for (let i = -6; i <= 0; i += 1) {
    const dateStr = getOffsetDateStr(i);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const label = dt.toLocaleDateString('en-US', { weekday: 'short' });
    const dayRecords = records.filter((r) => r.date === dateStr);
    const present = dayRecords.filter((r) => r.status === 'Present' || r.status === 'Half Day').length;
    const late = dayRecords.filter((r) => r.status === 'Late').length;
    const leave = dayRecords.filter((r) => r.status === 'On Leave').length;
    const explicitAbsent = dayRecords.filter((r) => r.status === 'Absent').length;
    const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
    const absent = isWeekend ? explicitAbsent : Math.max(explicitAbsent, Math.max(0, totalEmployees - present - late - leave));
    series.push({ label, date: dateStr, present, late, absent, leave });
  }
  return series;
}

export function buildMonthlyAttendanceTrend(
  records: AttendanceRecord[]
): { label: string; attendanceRate: number; presentCount: number }[] {
  // Last 4 weeks grouped by 5-day business intervals or calendar weeks
  const buckets: { label: string; attendanceRate: number; presentCount: number }[] = [];
  for (let week = 3; week >= 0; week -= 1) {
    const startOffset = -(week * 7 + 6);
    const endOffset = -(week * 7);
    const datesInWeek: string[] = [];
    for (let o = startOffset; o <= endOffset; o += 1) {
      datesInWeek.push(getOffsetDateStr(o));
    }
    const weekRecords = records.filter((r) => datesInWeek.includes(r.date));
    const attended = weekRecords.filter(
      (r) => r.status === 'Present' || r.status === 'Late' || r.status === 'Half Day'
    ).length;
    const total = weekRecords.length || 1;
    const rate = Math.round((attended / total) * 100);
    const label = week === 0 ? 'This Week' : `${week}w ago`;
    buckets.push({ label, attendanceRate: weekRecords.length ? rate : 0, presentCount: attended });
  }
  return buckets;
}
