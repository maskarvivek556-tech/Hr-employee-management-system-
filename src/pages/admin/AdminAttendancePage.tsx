import React, { useMemo, useState } from 'react';
import { CalendarCheck2, Camera, Edit3, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { Avatar } from '../../components/Avatar';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, TableColumn } from '../../components/DataTable';
import { EmptyState } from '../../components/EmptyState';
import { AttendanceStatusBadge } from '../../components/LeaveStatusBadge';
import { Modal } from '../../components/Modal';
import { useAppData } from '../../context/AppDataContext';
import { DEPARTMENTS } from '../../data/initialData';
import {
  calculateHoursBetween,
  formatDateDisplay,
  formatHours,
  formatTimeDisplay,
  getTodayDateStr,
} from '../../lib/helpers';
import { AttendanceRecord, AttendanceStatus } from '../../types/ems';

export const AdminAttendancePage: React.FC = () => {
  const { employees, attendance, adminSaveAttendanceRecord, adminDeleteAttendanceRecord, showToast } =
    useAppData();

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState(getTodayDateStr());
  const [monthFilter, setMonthFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [photoPreview, setPhotoPreview] = useState<{ title: string; checkIn?: string; checkOut?: string } | null>(
    null
  );
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<AttendanceRecord | null>(null);

  const [formState, setFormState] = useState<{
    id?: string;
    employeeId: string;
    date: string;
    checkInHm: string;
    checkOutHm: string;
    status: AttendanceStatus;
    note: string;
  }>({
    employeeId: employees[0]?.id || '',
    date: getTodayDateStr(),
    checkInHm: '09:00',
    checkOutHm: '18:00',
    status: 'Present',
    note: '',
  });
  const [formError, setFormError] = useState('');

  const departments = useMemo(() => {
    const set = new Set([...DEPARTMENTS, ...employees.map((e) => e.department)]);
    return ['All', ...Array.from(set)];
  }, [employees]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attendance
      .filter((rec) => {
        const matchesDate = !dateFilter || rec.date === dateFilter;
        const matchesMonth = !monthFilter || rec.date.startsWith(monthFilter);
        const matchesDept = deptFilter === 'All' || rec.department === deptFilter;
        const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
        const matchesSearch =
          !q ||
          rec.employeeName.toLowerCase().includes(q) ||
          rec.employeeCode.toLowerCase().includes(q) ||
          rec.department.toLowerCase().includes(q);
        return matchesDate && matchesMonth && matchesDept && matchesStatus && matchesSearch;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, dateFilter, deptFilter, monthFilter, searchQuery, statusFilter]);

  const monthlySummary = useMemo(() => {
    const targetMonth = monthFilter || getTodayDateStr().slice(0, 7);
    const monthRecords = attendance.filter((r) => r.date.startsWith(targetMonth));
    return {
      month: targetMonth,
      total: monthRecords.length,
      present: monthRecords.filter((r) => r.status === 'Present').length,
      late: monthRecords.filter((r) => r.status === 'Late').length,
      halfDay: monthRecords.filter((r) => r.status === 'Half Day').length,
      onLeave: monthRecords.filter((r) => r.status === 'On Leave').length,
      absent: monthRecords.filter((r) => r.status === 'Absent').length,
    };
  }, [attendance, monthFilter]);

  const toHm = (iso: string | null) => {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const openAddRecord = () => {
    setFormError('');
    setFormState({
      employeeId: employees[0]?.id || '',
      date: dateFilter || getTodayDateStr(),
      checkInHm: '09:00',
      checkOutHm: '18:00',
      status: 'Present',
      note: '',
    });
    setEditModalOpen(true);
  };

  const openEditRecord = (rec: AttendanceRecord) => {
    setFormError('');
    setFormState({
      id: rec.id,
      employeeId: rec.employeeId,
      date: rec.date,
      checkInHm: toHm(rec.checkInTime),
      checkOutHm: toHm(rec.checkOutTime),
      status: rec.status,
      note: rec.note || '',
    });
    setEditModalOpen(true);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const emp = employees.find((item) => item.id === formState.employeeId);
    if (!emp) return setFormError('Please select an employee.');
    if (!formState.date) return setFormError('Please choose a date.');

    const needsTimes = formState.status === 'Present' || formState.status === 'Late' || formState.status === 'Half Day';
    let checkInIso: string | null = null;
    let checkOutIso: string | null = null;
    let totalHours = 0;

    if (needsTimes && formState.checkInHm) {
      checkInIso = `${formState.date}T${formState.checkInHm}:00`;
      if (formState.checkOutHm) {
        checkOutIso = `${formState.date}T${formState.checkOutHm}:00`;
        if (new Date(checkOutIso).getTime() <= new Date(checkInIso).getTime()) {
          return setFormError('Check Out time must be later than Check In time.');
        }
        totalHours = calculateHoursBetween(checkInIso, checkOutIso);
      }
    }

    adminSaveAttendanceRecord({
      id: formState.id,
      employeeId: emp.id,
      employeeCode: emp.employeeCode,
      employeeName: emp.fullName,
      department: emp.department,
      date: formState.date,
      checkInTime: checkInIso,
      checkOutTime: checkOutIso,
      totalHours,
      status: formState.status,
      note: formState.note.trim() || undefined,
    });

    showToast(`Attendance record saved for ${emp.fullName}.`);
    setEditModalOpen(false);
  };

  const columns: TableColumn<AttendanceRecord>[] = [
    {
      key: 'date',
      header: 'Date',
      render: (r) => (
        <span className="font-mono-num text-xs text-slate-700 whitespace-nowrap">
          {formatDateDisplay(r.date)}
        </span>
      ),
    },
    {
      key: 'employee',
      header: 'Employee',
      render: (r) => {
        const emp = employees.find((e) => e.id === r.employeeId);
        return (
          <div className="flex items-center gap-2.5 min-w-[180px]">
            <Avatar src={emp?.profilePhoto} name={r.employeeName} size="sm" />
            <div className="min-w-0">
              <p className="font-medium text-slate-900 truncate">{r.employeeName}</p>
              <p className="text-xs text-slate-500 font-mono-num">
                {r.employeeCode} · {r.department}
              </p>
            </div>
          </div>
        );
      },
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
      header: 'Total Hours',
      align: 'right',
      render: (r) => <span className="font-mono-num text-xs font-semibold text-slate-800">{formatHours(r.totalHours)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <div>
          <AttendanceStatusBadge status={r.status} />
          {r.correctedByAdmin && <p className="text-[11px] text-slate-400">Admin adjusted</p>}
        </div>
      ),
    },
    {
      key: 'photo',
      header: 'Camera Proof',
      render: (r) =>
        r.checkInPhoto || r.checkOutPhoto ? (
          <button
            type="button"
            onClick={() =>
              setPhotoPreview({
                title: `${r.employeeName} · ${formatDateDisplay(r.date)}`,
                checkIn: r.checkInPhoto,
                checkOut: r.checkOutPhoto,
              })
            }
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] hover:underline whitespace-nowrap"
          >
            <Camera className="w-3.5 h-3.5" />
            View Photo
          </button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditRecord(r)}
            title="Correct Attendance"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingRecord(r)}
            title="Delete Record"
            className="p-1.5 text-slate-500 hover:text-[#DC2626] hover:bg-red-50 rounded-md"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AppShell
      title="Attendance Management"
      searchValue={searchQuery}
      searchPlaceholder="Search employee name or ID..."
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-5">
        {/* Monthly Summary Strip */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 font-mono-num">Monthly Summary · {monthlySummary.month}</p>
            <p className="text-sm font-semibold text-slate-900 mt-0.5">
              {monthlySummary.total} total logged records
            </p>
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
              <span className="text-xs text-slate-500 block">Absent</span>
              <span className="font-bold text-[#DC2626] font-mono-num">{monthlySummary.absent}</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="sr-only" htmlFor="att-date-filter">
                Date
              </label>
              <input
                id="att-date-filter"
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  if (e.target.value) setMonthFilter('');
                }}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
              />
            </div>

            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="px-3 py-2 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                All Dates
              </button>
            )}

            <input
              type="month"
              aria-label="Filter by month"
              value={monthFilter}
              onChange={(e) => {
                setMonthFilter(e.target.value);
                if (e.target.value) setDateFilter('');
              }}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
            />

            <select
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by attendance status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Half Day">Half Day</option>
              <option value="On Leave">On Leave</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          <button
            type="button"
            onClick={openAddRecord}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add / Correct Entry
          </button>
        </div>

        <DataTable
          columns={columns}
          data={filteredRecords}
          rowKey={(r) => r.id}
          emptyState={
            <EmptyState
              icon={CalendarCheck2}
              title="No attendance records match your filters"
              description="Try clearing the date filter to view full historical attendance logs, or add an attendance record."
              actionLabel="Show All Dates"
              onAction={() => {
                setDateFilter('');
                setMonthFilter('');
                setDeptFilter('All');
                setStatusFilter('All');
                setSearchQuery('');
              }}
            />
          }
        />
      </div>

      {/* Add / Correct Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={formState.id ? 'Correct Attendance Record' : 'Log Attendance Record'}
        subtitle="Admin adjustments sync immediately to dashboards and employee history."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="admin-att-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg"
            >
              Save Record
            </button>
          </>
        }
      >
        <form id="admin-att-form" onSubmit={handleSaveRecord} className="space-y-4">
          {formError && (
            <div className="p-3 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-lg">
              {formError}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Employee</label>
            <select
              value={formState.employeeId}
              disabled={Boolean(formState.id)}
              onChange={(e) => setFormState((s) => ({ ...s, employeeId: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white disabled:bg-slate-100"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employeeCode} — {emp.fullName} ({emp.department})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
              <input
                type="date"
                value={formState.date}
                onChange={(e) => setFormState((s) => ({ ...s, date: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Attendance Status</label>
              <select
                value={formState.status}
                onChange={(e) => setFormState((s) => ({ ...s, status: e.target.value as AttendanceStatus }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Half Day">Half Day</option>
                <option value="On Leave">On Leave</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
          </div>

          {(formState.status === 'Present' || formState.status === 'Late' || formState.status === 'Half Day') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Check In Time</label>
                <input
                  type="time"
                  value={formState.checkInHm}
                  onChange={(e) => setFormState((s) => ({ ...s, checkInHm: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Check Out Time</label>
                <input
                  type="time"
                  value={formState.checkOutHm}
                  onChange={(e) => setFormState((s) => ({ ...s, checkOutHm: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Admin Note</label>
            <textarea
              rows={2}
              value={formState.note}
              onChange={(e) => setFormState((s) => ({ ...s, note: e.target.value }))}
              placeholder="Reason for correction or entry..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </form>
      </Modal>

      {/* Camera Photo Verification Modal */}
      <Modal
        isOpen={Boolean(photoPreview)}
        onClose={() => setPhotoPreview(null)}
        title={photoPreview?.title || 'Camera Verification'}
        size="md"
      >
        {photoPreview && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600">Check-In Photo</p>
              {photoPreview.checkIn ? (
                <img
                  src={photoPreview.checkIn}
                  alt="Check-in live photo"
                  className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="aspect-[4/3] rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                  No photo
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-600">Check-Out Photo</p>
              {photoPreview.checkOut ? (
                <img
                  src={photoPreview.checkOut}
                  alt="Check-out live photo"
                  className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200"
                />
              ) : (
                <div className="aspect-[4/3] rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                  Not checked out
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingRecord)}
        onClose={() => setDeletingRecord(null)}
        onConfirm={() => {
          if (deletingRecord) {
            adminDeleteAttendanceRecord(deletingRecord.id);
            showToast('Attendance record removed.', 'info');
          }
        }}
        title="Delete Attendance Record"
        message={
          deletingRecord
            ? `Remove attendance record for ${deletingRecord.employeeName} on ${formatDateDisplay(
                deletingRecord.date
              )}?`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
      />
    </AppShell>
  );
};
