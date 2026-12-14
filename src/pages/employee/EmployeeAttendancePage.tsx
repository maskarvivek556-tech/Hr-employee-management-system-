import React, { useMemo, useState } from 'react';
import { CalendarCheck2, Camera } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { AttendanceCard } from '../../components/AttendanceCard';
import { DataTable, TableColumn } from '../../components/DataTable';
import { EmptyState } from '../../components/EmptyState';
import { AttendanceStatusBadge } from '../../components/LeaveStatusBadge';
import { LiveCameraCapture } from '../../components/LiveCameraCapture';
import { Modal } from '../../components/Modal';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateDisplay, formatHours, formatTimeDisplay, getTodayDateStr } from '../../lib/helpers';
import { AttendanceRecord } from '../../types/ems';

export const EmployeeAttendancePage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    employees,
    attendance,
    companySettings,
    employeePrefs,
    employeeCheckIn,
    employeeCheckOut,
    updateTodayShiftNote,
    showToast,
  } = useAppData();

  const [cameraMode, setCameraMode] = useState<'check-in' | 'check-out' | null>(null);
  const [monthFilter, setMonthFilter] = useState(getTodayDateStr().slice(0, 7));
  const [statusFilter, setStatusFilter] = useState('All');
  const [photoModal, setPhotoModal] = useState<AttendanceRecord | null>(null);

  const employee = useMemo(
    () => employees.find((e) => e.id === currentUser?.employeeId || e.email === currentUser?.email),
    [currentUser?.email, currentUser?.employeeId, employees]
  );

  const today = getTodayDateStr();

  const myRecords = useMemo(() => {
    if (!employee) return [];
    return attendance
      .filter((r) => r.employeeId === employee.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, employee]);

  const todayRecord = useMemo(
    () => myRecords.find((r) => r.date === today),
    [myRecords, today]
  );

  const filteredRecords = useMemo(() => {
    return myRecords.filter((r) => {
      const matchMonth = !monthFilter || r.date.startsWith(monthFilter);
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchMonth && matchStatus;
    });
  }, [monthFilter, myRecords, statusFilter]);

  const monthlySummary = useMemo(() => {
    const list = myRecords.filter((r) => !monthFilter || r.date.startsWith(monthFilter));
    const present = list.filter((r) => r.status === 'Present').length;
    const late = list.filter((r) => r.status === 'Late').length;
    const halfDay = list.filter((r) => r.status === 'Half Day').length;
    const absent = list.filter((r) => r.status === 'Absent').length;
    const onLeave = list.filter((r) => r.status === 'On Leave').length;
    const totalHours = list.reduce((acc, r) => acc + (r.totalHours || 0), 0);
    return { present, late, halfDay, absent, onLeave, totalHours };
  }, [monthFilter, myRecords]);

  if (!employee) return null;

  const handleCameraSubmit = (photoDataUrl: string) => {
    if (cameraMode === 'check-in') {
      const res = employeeCheckIn(employee, photoDataUrl);
      if (!res.ok) showToast(res.error, 'error');
      else showToast('Check-In recorded with live camera verification.');
    } else if (cameraMode === 'check-out') {
      const res = employeeCheckOut(employee, photoDataUrl);
      if (!res.ok) showToast(res.error, 'error');
      else showToast('Check-Out recorded and total hours calculated.');
    }
    setCameraMode(null);
  };

  const columns: TableColumn<AttendanceRecord>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (r) => <span className="font-mono-num text-xs font-medium text-slate-800">{formatDateDisplay(r.date)}</span>,
    },
    {
      key: 'checkIn',
      header: 'Check In',
      render: (r) => <span className="font-mono-num text-xs text-slate-700">{formatTimeDisplay(r.checkInTime)}</span>,
    },
    {
      key: 'checkOut',
      header: 'Check Out',
      render: (r) => <span className="font-mono-num text-xs text-slate-700">{formatTimeDisplay(r.checkOutTime)}</span>,
    },
    {
      key: 'hours',
      header: 'Working Hours',
      align: 'right',
      render: (r) => <span className="font-mono-num text-xs font-semibold text-slate-800">{formatHours(r.totalHours)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <AttendanceStatusBadge status={r.status} />,
    },
    {
      key: 'note',
      header: 'Note',
      render: (r) => <span className="text-xs text-slate-500 line-clamp-1 max-w-[200px]">{r.note || '—'}</span>,
    },
    {
      key: 'photo',
      header: 'Live Photo',
      align: 'right',
      render: (r) =>
        r.checkInPhoto || r.checkOutPhoto ? (
          <button
            type="button"
            onClick={() => setPhotoModal(r)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#4F46E5] hover:underline whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            View Proof
          </button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
  ];

  return (
    <AppShell title="My Attendance">
      <div className="space-y-6">
        <AttendanceCard
          todayRecord={todayRecord}
          settings={companySettings}
          onStartCheckIn={() => setCameraMode('check-in')}
          onStartCheckOut={() => setCameraMode('check-out')}
          onSaveShiftNote={(note) => {
            const res = updateTodayShiftNote(employee.id, note);
            if (!res.ok) showToast(res.error, 'error');
            else showToast('Shift note updated.');
          }}
        />

        {/* Monthly Attendance Summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="month"
              aria-label="Filter month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            />
            {monthFilter && (
              <button
                type="button"
                onClick={() => setMonthFilter('')}
                className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                All Months
              </button>
            )}
            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half Day">Half Day</option>
              <option value="On Leave">On Leave</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Present</span>
              <span className="font-bold text-[#16A34A] font-mono-num">{monthlySummary.present}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Late</span>
              <span className="font-bold text-[#D97706] font-mono-num">{monthlySummary.late}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Half Day</span>
              <span className="font-bold text-[#4F46E5] font-mono-num">{monthlySummary.halfDay}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">On Leave</span>
              <span className="font-bold text-sky-700 font-mono-num">{monthlySummary.onLeave}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Total Hours</span>
              <span className="font-bold text-slate-900 font-mono-num">
                {formatHours(monthlySummary.totalHours)}
              </span>
            </div>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={filteredRecords}
          rowKey={(r) => r.id}
          compact={employeePrefs.compactTables}
          emptyState={
            <EmptyState
              icon={CalendarCheck2}
              title="No attendance records found"
              description="No attendance logs exist for the selected month or status."
              actionLabel="Show All Records"
              onAction={() => {
                setMonthFilter('');
                setStatusFilter('All');
              }}
            />
          }
        />
      </div>

      <LiveCameraCapture
        isOpen={Boolean(cameraMode)}
        mode={cameraMode || 'check-in'}
        employeeName={employee.fullName}
        onClose={() => setCameraMode(null)}
        onSubmitPhoto={handleCameraSubmit}
      />

      <Modal
        isOpen={Boolean(photoModal)}
        onClose={() => setPhotoModal(null)}
        title={photoModal ? `Verification Photos · ${formatDateDisplay(photoModal.date)}` : 'Verification'}
        size="md"
      >
        {photoModal && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600">
                Check In ({formatTimeDisplay(photoModal.checkInTime)})
              </p>
              {photoModal.checkInPhoto ? (
                <img
                  src={photoModal.checkInPhoto}
                  alt="Check-in capture"
                  className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="aspect-[4/3] rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-xs text-slate-400">
                  No photo
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600">
                Check Out ({formatTimeDisplay(photoModal.checkOutTime)})
              </p>
              {photoModal.checkOutPhoto ? (
                <img
                  src={photoModal.checkOutPhoto}
                  alt="Check-out capture"
                  className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="aspect-[4/3] rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-xs text-slate-400">
                  No photo
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};
