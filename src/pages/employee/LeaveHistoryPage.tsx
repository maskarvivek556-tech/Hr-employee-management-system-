import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, CalendarPlus2, Edit3, Trash2 } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, TableColumn } from '../../components/DataTable';
import { EmptyState } from '../../components/EmptyState';
import { LeaveStatusBadge, PaymentStatusBadge } from '../../components/LeaveStatusBadge';
import { Modal } from '../../components/Modal';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { calculateInclusiveDays, formatDateDisplay } from '../../lib/helpers';
import { LeaveRequest, LeaveType } from '../../types/ems';

export const LeaveHistoryPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    employees,
    leaveRequests,
    employeePrefs,
    updatePendingLeaveRequest,
    cancelLeaveRequest,
    showToast,
  } = useAppData();
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState('All');
  const [cancellingLeave, setCancellingLeave] = useState<LeaveRequest | null>(null);
  const [editingLeave, setEditingLeave] = useState<LeaveRequest | null>(null);
  const [editType, setEditType] = useState<LeaveType>('Casual Leave');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editReason, setEditReason] = useState('');
  const [editError, setEditError] = useState('');

  const employee = useMemo(
    () => employees.find((e) => e.id === currentUser?.employeeId || e.email === currentUser?.email),
    [currentUser?.email, currentUser?.employeeId, employees]
  );

  const myLeaves = useMemo(() => {
    if (!employee) return [];
    return leaveRequests
      .filter((l) => l.employeeId === employee.id)
      .filter((l) => statusFilter === 'All' || l.status === statusFilter)
      .sort((a, b) => b.requestDate.localeCompare(a.requestDate));
  }, [employee, leaveRequests, statusFilter]);

  if (!employee) return null;

  const openEditModal = (leave: LeaveRequest) => {
    setEditingLeave(leave);
    setEditType(leave.leaveType);
    setEditStart(leave.startDate);
    setEditEnd(leave.endDate);
    setEditReason(leave.reason);
    setEditError('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLeave) return;
    setEditError('');
    const res = updatePendingLeaveRequest(editingLeave.id, employee, {
      leaveType: editType,
      startDate: editStart,
      endDate: editEnd,
      reason: editReason,
    });
    if (!res.ok) {
      setEditError(res.error);
      return;
    }
    showToast(`Leave request ${editingLeave.requestCode} updated.`);
    setEditingLeave(null);
  };

  const columns: TableColumn<LeaveRequest>[] = [
    {
      key: 'requestCode',
      header: 'Request ID',
      render: (l) => <span className="font-mono-num text-xs font-semibold text-slate-800">{l.requestCode}</span>,
    },
    {
      key: 'leaveType',
      header: 'Leave Type',
      render: (l) => <span className="text-sm text-slate-800 whitespace-nowrap">{l.leaveType}</span>,
    },
    {
      key: 'fromDate',
      header: 'From Date',
      render: (l) => <span className="font-mono-num text-xs text-slate-700 whitespace-nowrap">{formatDateDisplay(l.startDate)}</span>,
    },
    {
      key: 'toDate',
      header: 'To Date',
      render: (l) => <span className="font-mono-num text-xs text-slate-700 whitespace-nowrap">{formatDateDisplay(l.endDate)}</span>,
    },
    {
      key: 'totalDays',
      header: 'Days',
      align: 'right',
      render: (l) => <span className="font-mono-num text-xs font-semibold text-slate-800">{l.totalDays}d</span>,
    },
    {
      key: 'requestDate',
      header: 'Requested',
      render: (l) => <span className="font-mono-num text-xs text-slate-500 whitespace-nowrap">{formatDateDisplay(l.requestDate)}</span>,
    },
    {
      key: 'status',
      header: 'Approval Status',
      render: (l) => <LeaveStatusBadge status={l.status} />,
    },
    {
      key: 'paymentStatus',
      header: 'Paid / Unpaid',
      render: (l) => <PaymentStatusBadge status={l.paymentStatus} />,
    },
    {
      key: 'adminRemark',
      header: 'Admin Remarks',
      render: (l) => (
        <span className="text-xs text-slate-600 line-clamp-2 max-w-[200px]">
          {l.adminRemark || '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (l) =>
        l.status === 'Pending' ? (
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => openEditModal(l)}
              title="Edit Pending Request"
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCancellingLeave(l)}
              title="Cancel Request"
              className="p-1.5 text-slate-500 hover:text-[#DC2626] hover:bg-red-50 rounded-md"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">Finalized</span>
        ),
    },
  ];

  return (
    <AppShell title="Leave History">
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  statusFilter === st ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/employee/apply-leave')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <CalendarPlus2 className="w-4 h-4" />
            Apply for Leave
          </button>
        </div>

        <DataTable
          columns={columns}
          data={myLeaves}
          rowKey={(l) => l.id}
          compact={employeePrefs.compactTables}
          emptyState={
            <EmptyState
              icon={CalendarDays}
              title="No leave history"
              description="You have not submitted any leave requests matching this filter."
              actionLabel="Apply for Leave"
              onAction={() => navigate('/employee/apply-leave')}
            />
          }
        />
      </div>

      {/* Edit Pending Leave Modal */}
      <Modal
        isOpen={Boolean(editingLeave)}
        onClose={() => setEditingLeave(null)}
        title={editingLeave ? `Edit Leave · ${editingLeave.requestCode}` : 'Edit Leave'}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditingLeave(null)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-leave-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg"
            >
              Save Changes
            </button>
          </>
        }
      >
        <form id="edit-leave-form" onSubmit={handleSaveEdit} className="space-y-4">
          {editError && (
            <div className="p-3 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-lg">
              {editError}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Leave Type</label>
            <select
              value={editType}
              onChange={(e) => setEditType(e.target.value as LeaveType)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {(['Casual Leave', 'Sick Leave', 'Earned Leave', 'Personal Leave', 'Emergency Leave', 'Unpaid Leave'] as LeaveType[]).map(
                (t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                )
              )}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Start Date</label>
              <input
                type="date"
                value={editStart}
                onChange={(e) => setEditStart(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">End Date</label>
              <input
                type="date"
                value={editEnd}
                onChange={(e) => setEditEnd(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
              />
            </div>
          </div>
          <p className="text-xs text-slate-500 font-mono-num">
            Updated duration: {calculateInclusiveDays(editStart, editEnd)} day(s)
          </p>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Reason</label>
            <textarea
              rows={3}
              value={editReason}
              onChange={(e) => setEditReason(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancellingLeave)}
        onClose={() => setCancellingLeave(null)}
        onConfirm={() => {
          if (cancellingLeave) {
            cancelLeaveRequest(cancellingLeave.id);
            showToast(`Leave request ${cancellingLeave.requestCode} cancelled.`, 'info');
          }
        }}
        title="Cancel Pending Leave Request"
        message={
          cancellingLeave
            ? `Cancel your pending ${cancellingLeave.leaveType} request (${cancellingLeave.requestCode}) for ${formatDateDisplay(
                cancellingLeave.startDate
              )}?`
            : ''
        }
        confirmLabel="Cancel Request"
        variant="danger"
      />
    </AppShell>
  );
};
