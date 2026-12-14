import React, { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, FileText, XCircle } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { Avatar } from '../../components/Avatar';
import { DataTable, TableColumn } from '../../components/DataTable';
import { EmptyState } from '../../components/EmptyState';
import { LeaveStatusBadge, PaymentStatusBadge } from '../../components/LeaveStatusBadge';
import { Modal } from '../../components/Modal';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { formatDateDisplay } from '../../lib/helpers';
import { LeaveRequest, PaymentStatus } from '../../types/ems';

export const AdminLeavesPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { employees, leaveRequests, reviewLeaveRequest, showToast } = useAppData();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  const [reviewingLeave, setReviewingLeave] = useState<LeaveRequest | null>(null);
  const [decision, setDecision] = useState<'Approved' | 'Rejected'>('Approved');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid');
  const [adminRemark, setAdminRemark] = useState('');
  const [reviewError, setReviewError] = useState('');

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leaveRequests
      .filter((l) => {
        const matchesStatus = statusFilter === 'All' || l.status === statusFilter;
        const matchesType = typeFilter === 'All' || l.leaveType === typeFilter;
        const matchesSearch =
          !q ||
          l.employeeName.toLowerCase().includes(q) ||
          l.requestCode.toLowerCase().includes(q) ||
          l.department.toLowerCase().includes(q);
        return matchesStatus && matchesType && matchesSearch;
      })
      .sort((a, b) => {
        if (a.status === 'Pending' && b.status !== 'Pending') return -1;
        if (a.status !== 'Pending' && b.status === 'Pending') return 1;
        return b.requestDate.localeCompare(a.requestDate);
      });
  }, [leaveRequests, searchQuery, statusFilter, typeFilter]);

  const openReview = (leave: LeaveRequest, defaultDecision: 'Approved' | 'Rejected') => {
    setReviewingLeave(leave);
    setDecision(defaultDecision);
    setPaymentStatus(leave.leaveType === 'Unpaid Leave' ? 'Unpaid' : 'Paid');
    setAdminRemark(leave.adminRemark || '');
    setReviewError('');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingLeave || !currentUser) return;
    setReviewError('');

    const res = reviewLeaveRequest({
      requestId: reviewingLeave.id,
      decision,
      paymentStatus: decision === 'Approved' ? paymentStatus : 'Not Applicable',
      adminRemark,
      reviewerName: currentUser.name,
    });

    if (!res.ok) {
      setReviewError(res.error);
      return;
    }

    showToast(
      `${reviewingLeave.requestCode} ${decision.toLowerCase()}${
        decision === 'Approved' ? ` as ${paymentStatus} leave` : ''
      }.`
    );
    setReviewingLeave(null);
  };

  const columns: TableColumn<LeaveRequest>[] = [
    {
      key: 'requestCode',
      header: 'Request ID',
      render: (l) => (
        <div>
          <span className="font-mono-num text-xs font-semibold text-slate-800">{l.requestCode}</span>
          <p className="text-[11px] text-slate-400 font-mono-num">{formatDateDisplay(l.requestDate)}</p>
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'Employee',
      render: (l) => {
        const emp = employees.find((e) => e.id === l.employeeId);
        return (
          <div className="flex items-center gap-2.5 min-w-[170px]">
            <Avatar src={emp?.profilePhoto} name={l.employeeName} size="sm" />
            <div className="min-w-0">
              <p className="font-medium text-slate-900 truncate">{l.employeeName}</p>
              <p className="text-xs text-slate-500 truncate">{l.department}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'leaveType',
      header: 'Leave Type',
      render: (l) => <span className="text-sm text-slate-800 whitespace-nowrap">{l.leaveType}</span>,
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (l) => (
        <div className="text-xs font-mono-num text-slate-700 whitespace-nowrap">
          {formatDateDisplay(l.startDate)} → {formatDateDisplay(l.endDate)}
        </div>
      ),
    },
    {
      key: 'totalDays',
      header: 'Days',
      align: 'right',
      render: (l) => <span className="font-mono-num text-xs font-semibold text-slate-800">{l.totalDays}d</span>,
    },
    {
      key: 'reason',
      header: 'Reason',
      render: (l) => (
        <div className="max-w-[220px]">
          <p className="text-xs text-slate-600 line-clamp-2">{l.reason}</p>
          {l.documentName && (
            <span className="inline-flex items-center gap-1 text-[11px] text-[#4F46E5] mt-0.5">
              <FileText className="w-3 h-3" /> {l.documentName}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Approval',
      render: (l) => <LeaveStatusBadge status={l.status} />,
    },
    {
      key: 'paymentStatus',
      header: 'Pay Type',
      render: (l) => <PaymentStatusBadge status={l.paymentStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (l) =>
        l.status === 'Pending' ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => openReview(l, 'Approved')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#16A34A] hover:bg-emerald-700 rounded-md transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => openReview(l, 'Rejected')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#DC2626] bg-red-50 hover:bg-red-100 rounded-md transition-colors whitespace-nowrap"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => openReview(l, l.status === 'Approved' ? 'Approved' : 'Rejected')}
            className="text-xs font-medium text-slate-600 hover:text-slate-900 underline whitespace-nowrap"
          >
            View Review
          </button>
        ),
    },
  ];

  const pendingCount = leaveRequests.filter((l) => l.status === 'Pending').length;

  return (
    <AppShell
      title="Leave Management"
      searchValue={searchQuery}
      searchPlaceholder="Search employee or request ID..."
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-5">
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {['All', 'Pending', 'Approved', 'Rejected'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by leave type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-700"
            >
              <option value="All">All Leave Types</option>
              <option value="Casual Leave">Casual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Earned Leave">Earned Leave</option>
              <option value="Personal Leave">Personal Leave</option>
              <option value="Emergency Leave">Emergency Leave</option>
              <option value="Unpaid Leave">Unpaid Leave</option>
            </select>
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            <span className="font-semibold text-slate-800">{pendingCount}</span> pending request(s)
          </p>
        </div>

        <DataTable
          columns={columns}
          data={filteredRequests}
          rowKey={(l) => l.id}
          emptyState={
            <EmptyState
              icon={CalendarDays}
              title="No leave requests found"
              description="No leave applications match the active filter criteria."
              actionLabel="Reset Filters"
              onAction={() => {
                setStatusFilter('All');
                setTypeFilter('All');
                setSearchQuery('');
              }}
            />
          }
        />
      </div>

      {/* Review / Approve / Reject Modal */}
      <Modal
        isOpen={Boolean(reviewingLeave)}
        onClose={() => setReviewingLeave(null)}
        title={reviewingLeave ? `Leave Request · ${reviewingLeave.requestCode}` : 'Review Leave'}
        subtitle={
          reviewingLeave
            ? `${reviewingLeave.employeeName} · ${reviewingLeave.department}`
            : undefined
        }
        size="md"
        footer={
          reviewingLeave && (
            <>
              <button
                type="button"
                onClick={() => setReviewingLeave(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
              >
                Close
              </button>
              {reviewingLeave.status === 'Pending' && (
                <button
                  type="submit"
                  form="review-leave-form"
                  className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
                    decision === 'Approved'
                      ? 'bg-[#16A34A] hover:bg-emerald-700'
                      : 'bg-[#DC2626] hover:bg-red-700'
                  }`}
                >
                  Confirm {decision === 'Approved' ? 'Approval' : 'Rejection'}
                </button>
              )}
            </>
          )
        }
      >
        {reviewingLeave && (
          <form id="review-leave-form" onSubmit={handleSubmitReview} className="space-y-4">
            {reviewError && (
              <div className="p-3 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-lg">
                {reviewError}
              </div>
            )}

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Leave Type</span>
                <span className="font-semibold text-slate-900">{reviewingLeave.leaveType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Period</span>
                <span className="font-mono-num text-slate-900">
                  {formatDateDisplay(reviewingLeave.startDate)} – {formatDateDisplay(reviewingLeave.endDate)} (
                  {reviewingLeave.totalDays}d)
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <p className="text-xs text-slate-500 mb-1">Employee Reason</p>
                <p className="text-slate-800 leading-relaxed">{reviewingLeave.reason}</p>
              </div>
              {reviewingLeave.documentDataUrl && (
                <div className="pt-2 border-t border-slate-200">
                  <p className="text-xs text-slate-500 mb-1">Supporting Document: {reviewingLeave.documentName}</p>
                  {reviewingLeave.documentType?.startsWith('image/') ? (
                    <img
                      src={reviewingLeave.documentDataUrl}
                      alt="Supporting document"
                      className="max-h-40 rounded border border-slate-200 object-contain"
                    />
                  ) : (
                    <a
                      href={reviewingLeave.documentDataUrl}
                      download={reviewingLeave.documentName || 'document'}
                      className="text-xs font-medium text-[#4F46E5] underline"
                    >
                      Download attachment
                    </a>
                  )}
                </div>
              )}
            </div>

            {reviewingLeave.status === 'Pending' ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">Decision</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDecision('Approved')}
                      className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors ${
                        decision === 'Approved'
                          ? 'bg-emerald-50 border-[#16A34A] text-[#16A34A]'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      Approve Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setDecision('Rejected')}
                      className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors ${
                        decision === 'Rejected'
                          ? 'bg-red-50 border-[#DC2626] text-[#DC2626]'
                          : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      Reject Request
                    </button>
                  </div>
                </div>

                {decision === 'Approved' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Leave Payment Classification (Required) *
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentStatus('Paid')}
                        className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors ${
                          paymentStatus === 'Paid'
                            ? 'bg-indigo-50 border-[#4F46E5] text-[#4F46E5]'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        Paid Leave
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentStatus('Unpaid')}
                        className={`py-2 px-3 text-sm font-medium rounded-lg border transition-colors ${
                          paymentStatus === 'Unpaid'
                            ? 'bg-slate-100 border-slate-700 text-slate-900'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        Unpaid Leave
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Approving automatically marks &ldquo;On Leave&rdquo; in attendance records for the requested dates.
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Admin Remark</label>
                  <textarea
                    rows={3}
                    value={adminRemark}
                    onChange={(e) => setAdminRemark(e.target.value)}
                    placeholder="Add feedback or instructions for the employee..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </>
            ) : (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Status</span>
                  <LeaveStatusBadge status={reviewingLeave.status} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Payment</span>
                  <PaymentStatusBadge status={reviewingLeave.paymentStatus} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Reviewed By</span>
                  <span className="text-slate-800">{reviewingLeave.reviewedBy || 'Admin'}</span>
                </div>
                {reviewingLeave.adminRemark && (
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-xs text-slate-500">Admin Remark</p>
                    <p className="text-slate-800 mt-0.5">{reviewingLeave.adminRemark}</p>
                  </div>
                )}
              </div>
            )}
          </form>
        )}
      </Modal>
    </AppShell>
  );
};
