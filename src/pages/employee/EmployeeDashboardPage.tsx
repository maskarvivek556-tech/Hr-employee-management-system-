import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Banknote,
  CalendarCheck2,
  CalendarOff,
  CalendarPlus2,
  CheckCircle2,
  Edit3,
  Megaphone,
  Plus,
  Trash2,
  UserCircle2,
  XCircle,
} from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { AttendanceCard } from '../../components/AttendanceCard';
import { AttendanceStatusBadge, LeaveStatusBadge, PaymentStatusBadge } from '../../components/LeaveStatusBadge';
import { LiveCameraCapture } from '../../components/LiveCameraCapture';
import { Modal } from '../../components/Modal';
import { StatCard } from '../../components/StatCard';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateDisplay, formatHours, formatTimeDisplay, generateId, getTodayDateStr } from '../../lib/helpers';
import { EmployeePersonalNote } from '../../types/ems';

export const EmployeeDashboardPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    employees,
    attendance,
    leaveRequests,
    companySettings,
    announcements,
    employeeCheckIn,
    employeeCheckOut,
    updateTodayShiftNote,
    savePersonalNote,
    deletePersonalNote,
    showToast,
  } = useAppData();
  const navigate = useNavigate();

  const [cameraMode, setCameraMode] = useState<'check-in' | 'check-out' | null>(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<EmployeePersonalNote | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const employee = useMemo(
    () => employees.find((e) => e.id === currentUser?.employeeId || e.email === currentUser?.email),
    [currentUser?.email, currentUser?.employeeId, employees]
  );

  const today = getTodayDateStr();

  const myAttendance = useMemo(() => {
    if (!employee) return [];
    return attendance
      .filter((a) => a.employeeId === employee.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance, employee]);

  const todayRecord = useMemo(
    () => myAttendance.find((a) => a.date === today),
    [myAttendance, today]
  );

  const myLeaves = useMemo(() => {
    if (!employee) return [];
    return leaveRequests
      .filter((l) => l.employeeId === employee.id)
      .sort((a, b) => b.requestDate.localeCompare(a.requestDate));
  }, [employee, leaveRequests]);

  const stats = useMemo(() => {
    const presentDays = myAttendance.filter(
      (a) => a.status === 'Present' || a.status === 'Late' || a.status === 'Half Day'
    ).length;
    const absentDays = myAttendance.filter((a) => a.status === 'Absent').length;
    const approvedLeaveDays = myLeaves
      .filter((l) => l.status === 'Approved')
      .reduce((sum, l) => sum + l.totalDays, 0);
    const paidLeaveUsed = myLeaves
      .filter((l) => l.status === 'Approved' && l.paymentStatus === 'Paid')
      .reduce((sum, l) => sum + l.totalDays, 0);
    const unpaidLeaveUsed = myLeaves
      .filter((l) => l.status === 'Approved' && l.paymentStatus === 'Unpaid')
      .reduce((sum, l) => sum + l.totalDays, 0);

    return {
      todayStatus: todayRecord ? todayRecord.status : 'Not Checked In',
      presentDays,
      absentDays,
      approvedLeaveDays,
      paidLeaveUsed,
      unpaidLeaveUsed,
    };
  }, [myAttendance, myLeaves, todayRecord]);

  if (!employee) return null;

  const handleCameraSubmit = (photoDataUrl: string) => {
    if (cameraMode === 'check-in') {
      const res = employeeCheckIn(employee, photoDataUrl);
      if (!res.ok) {
        showToast(res.error, 'error');
      } else {
        showToast('Checked in successfully with live camera verification.');
      }
    } else if (cameraMode === 'check-out') {
      const res = employeeCheckOut(employee, photoDataUrl);
      if (!res.ok) {
        showToast(res.error, 'error');
      } else {
        showToast('Checked out successfully with live camera verification.');
      }
    }
    setCameraMode(null);
  };

  const openNoteModal = (note?: EmployeePersonalNote) => {
    setEditingNote(note ?? null);
    setNoteTitle(note?.title || '');
    setNoteContent(note?.content || '');
    setNoteModalOpen(true);
  };

  const handleSavePersonalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) {
      showToast('Please enter both a title and note content.', 'error');
      return;
    }
    savePersonalNote(employee.id, {
      id: editingNote ? editingNote.id : generateId('note'),
      title: noteTitle.trim(),
      content: noteContent.trim(),
    });
    showToast(editingNote ? 'Personal note updated.' : 'Personal note created.');
    setNoteModalOpen(false);
  };

  const hasCheckedIn = Boolean(todayRecord?.checkInTime);
  const hasCheckedOut = Boolean(todayRecord?.checkOutTime);
  const isOnLeaveToday = todayRecord?.status === 'On Leave';

  return (
    <AppShell title="Employee Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner & Quick Actions */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">
              {employee.employeeCode} · {employee.department} · {employee.designation}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Welcome back, {employee.fullName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isOnLeaveToday && !hasCheckedIn && (
              <button
                type="button"
                onClick={() => setCameraMode('check-in')}
                className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Check In
              </button>
            )}
            {!isOnLeaveToday && hasCheckedIn && !hasCheckedOut && (
              <button
                type="button"
                onClick={() => setCameraMode('check-out')}
                className="px-4 py-2 text-sm font-medium text-white bg-[#DC2626] hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap"
              >
                Check Out
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/employee/apply-leave')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <CalendarPlus2 className="w-4 h-4" />
              Apply for Leave
            </button>
            <button
              type="button"
              onClick={() => navigate('/employee/attendance')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <CalendarCheck2 className="w-4 h-4" />
              View Attendance
            </button>
            <button
              type="button"
              onClick={() => navigate('/employee/profile')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <UserCircle2 className="w-4 h-4" />
              Update Profile
            </button>
          </div>
        </div>

        {/* 5 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard
            label="Today's Status"
            value={stats.todayStatus}
            subtext={todayRecord?.checkInTime ? `In at ${formatTimeDisplay(todayRecord.checkInTime)}` : 'Action required'}
            icon={CalendarCheck2}
            tone={todayRecord?.status === 'Present' ? 'success' : 'indigo'}
          />
          <StatCard
            label="Total Present Days"
            value={stats.presentDays}
            subtext="Recorded shifts"
            icon={CheckCircle2}
            tone="success"
          />
          <StatCard
            label="Total Absent Days"
            value={stats.absentDays}
            subtext="Missed workdays"
            icon={XCircle}
            tone="danger"
          />
          <StatCard
            label="Total Leave Days"
            value={stats.approvedLeaveDays}
            subtext="Approved time off"
            icon={CalendarOff}
            tone="warning"
          />
          <StatCard
            label="Paid Leave Balance"
            value={`${employee.paidLeaveBalance} days`}
            subtext={`Annual allowance: ${companySettings.defaultPaidLeaveAllowance}d`}
            icon={Banknote}
            tone="indigo"
          />
        </div>

        {/* Today's Attendance Card with Live Camera Verification */}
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

        {/* Recent Attendance + Recent Leave Requests + Leave Balance */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Recent Attendance</h3>
              <button
                type="button"
                onClick={() => navigate('/employee/attendance')}
                className="text-xs font-semibold text-[#4F46E5] hover:underline"
              >
                Full history
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {myAttendance.slice(0, 5).map((rec) => (
                <div key={rec.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-900 font-mono-num">
                      {formatDateDisplay(rec.date)}
                    </p>
                    <p className="text-xs text-slate-500 font-mono-num">
                      {formatTimeDisplay(rec.checkInTime)} – {formatTimeDisplay(rec.checkOutTime)}
                    </p>
                  </div>
                  <div className="text-right">
                    <AttendanceStatusBadge status={rec.status} />
                    <p className="text-[11px] text-slate-500 font-mono-num mt-0.5">
                      {formatHours(rec.totalHours)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">Recent Leave Requests</h3>
              <button
                type="button"
                onClick={() => navigate('/employee/leave-history')}
                className="text-xs font-semibold text-[#4F46E5] hover:underline"
              >
                View all
              </button>
            </div>
            {myLeaves.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No leave requests submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {myLeaves.slice(0, 4).map((l) => (
                  <div key={l.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{l.leaveType}</p>
                      <p className="text-xs text-slate-500 font-mono-num">
                        {formatDateDisplay(l.startDate)} · {l.totalDays}d
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-0.5">
                      <LeaveStatusBadge status={l.status} />
                      <div>
                        <PaymentStatusBadge status={l.paymentStatus} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Leave Balance Summary</h3>
              <p className="text-xs text-slate-500 mt-0.5">Current annual leave allocation</p>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Annual Paid Allowance</span>
                  <span className="font-semibold text-slate-900 font-mono-num">
                    {companySettings.defaultPaidLeaveAllowance} days
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Paid Leaves Used</span>
                  <span className="font-semibold text-slate-900 font-mono-num">
                    {stats.paidLeaveUsed} days
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100">
                  <span className="text-slate-600">Unpaid Leaves Taken</span>
                  <span className="font-semibold text-slate-900 font-mono-num">
                    {stats.unpaidLeaveUsed} days
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-semibold text-slate-900">Available Paid Balance</span>
                  <span className="text-lg font-bold text-[#4F46E5] font-mono-num">
                    {employee.paidLeaveBalance} days
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/employee/apply-leave')}
              className="mt-5 w-full py-2 px-4 text-sm font-medium text-[#4F46E5] bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
            >
              Request Time Off
            </button>
          </section>
        </div>

        {/* Company Announcements + Personal Work Notes CRUD */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#4F46E5]" />
              <h3 className="text-base font-semibold text-slate-900">Company Announcements</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {announcements.map((ann) => (
                <div key={ann.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">{ann.title}</h4>
                    <span className="text-xs text-slate-400 font-mono-num whitespace-nowrap">
                      {formatDateDisplay(ann.publishedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {ann.category} · {ann.author}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed">{ann.content}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">My Personal Work Notes</h3>
                <p className="text-xs text-slate-500">Private task reminders saved to your profile</p>
              </div>
              <button
                type="button"
                onClick={() => openNoteModal()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                New Note
              </button>
            </div>

            {(employee.workNotes || []).length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                No personal notes yet. Add a reminder or shift note above.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {(employee.workNotes || []).map((note) => (
                  <div key={note.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900">{note.title}</p>
                      <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{note.content}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openNoteModal(note)}
                        aria-label="Edit note"
                        className="p-1.5 text-slate-400 hover:text-slate-800 rounded-md"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deletePersonalNote(employee.id, note.id);
                          showToast('Personal note deleted.', 'info');
                        }}
                        aria-label="Delete note"
                        className="p-1.5 text-slate-400 hover:text-[#DC2626] rounded-md"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Live Camera Capture Modal */}
      <LiveCameraCapture
        isOpen={Boolean(cameraMode)}
        mode={cameraMode || 'check-in'}
        employeeName={employee.fullName}
        onClose={() => setCameraMode(null)}
        onSubmitPhoto={handleCameraSubmit}
      />

      {/* Personal Note CRUD Modal */}
      <Modal
        isOpen={noteModalOpen}
        onClose={() => setNoteModalOpen(false)}
        title={editingNote ? 'Edit Personal Note' : 'New Personal Note'}
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setNoteModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="personal-note-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg"
            >
              Save Note
            </button>
          </>
        }
      >
        <form id="personal-note-form" onSubmit={handleSavePersonalNote} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Title</label>
            <input
              type="text"
              required
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="e.g. Sprint Demo Prep"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Details</label>
            <textarea
              rows={4}
              required
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Write your note..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};
