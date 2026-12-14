import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CalendarPlus2, FileText, Upload } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { calculateInclusiveDays, getTodayDateStr } from '../../lib/helpers';
import { LeaveType } from '../../types/ems';

const LEAVE_TYPES: LeaveType[] = [
  'Casual Leave',
  'Sick Leave',
  'Earned Leave',
  'Personal Leave',
  'Emergency Leave',
  'Unpaid Leave',
];

export const ApplyLeavePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { employees, companySettings, submitLeaveRequest, showToast } = useAppData();
  const navigate = useNavigate();

  const employee = useMemo(
    () => employees.find((e) => e.id === currentUser?.employeeId || e.email === currentUser?.email),
    [currentUser?.email, currentUser?.employeeId, employees]
  );

  const today = getTodayDateStr();
  const [leaveType, setLeaveType] = useState<LeaveType>('Casual Leave');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [reason, setReason] = useState('');
  const [docName, setDocName] = useState<string | undefined>();
  const [docDataUrl, setDocDataUrl] = useState<string | undefined>();
  const [docType, setDocType] = useState<string | undefined>();
  const [error, setError] = useState('');

  const totalDays = useMemo(() => calculateInclusiveDays(startDate, endDate), [endDate, startDate]);

  if (!employee) return null;

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Supporting document must be under 2 MB for browser storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDocName(file.name);
        setDocType(file.type);
        setDocDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const res = submitLeaveRequest({
      employee,
      leaveType,
      startDate,
      endDate,
      reason,
      documentName: docName,
      documentDataUrl: docDataUrl,
      documentType: docType,
    });

    if (!res.ok) {
      setError(res.error);
      return;
    }

    showToast(`Leave request ${res.request.requestCode} submitted for Admin approval.`);
    navigate('/employee/leave-history');
  };

  return (
    <AppShell title="Apply for Leave">
      <div className="max-w-3xl space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Available Paid Leave Balance</p>
            <p className="text-2xl font-bold text-[#4F46E5] font-mono-num mt-0.5">
              {employee.paidLeaveBalance} days
            </p>
          </div>
          <div className="text-xs text-slate-500 space-y-0.5">
            <p>
              Past-date leave requests:{' '}
              <span className="font-semibold text-slate-700">
                {companySettings.allowPastDateLeave ? 'Enabled by Admin' : 'Disabled (Today or future only)'}
              </span>
            </p>
            <p>Final Paid / Unpaid classification is assigned by Admin upon approval.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="leave-type" className="block text-xs font-medium text-slate-600 mb-1">
                Leave Type *
              </label>
              <select
                id="leave-type"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {LEAVE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="leave-start" className="block text-xs font-medium text-slate-600 mb-1">
                Start Date *
              </label>
              <input
                id="leave-start"
                type="date"
                min={companySettings.allowPastDateLeave ? undefined : today}
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (e.target.value > endDate) setEndDate(e.target.value);
                }}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg font-mono-num"
              />
            </div>

            <div>
              <label htmlFor="leave-end" className="block text-xs font-medium text-slate-600 mb-1">
                End Date *
              </label>
              <input
                id="leave-end"
                type="date"
                min={startDate || (companySettings.allowPastDateLeave ? undefined : today)}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg font-mono-num"
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 flex items-center justify-between">
            <span className="text-sm text-slate-600">Total Requested Duration</span>
            <span className="text-base font-bold text-slate-900 font-mono-num">
              {totalDays} {totalDays === 1 ? 'day' : 'days'}
            </span>
          </div>

          <div>
            <label htmlFor="leave-reason" className="block text-xs font-medium text-slate-600 mb-1">
              Reason for Leave *
            </label>
            <textarea
              id="leave-reason"
              rows={4}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a clear explanation for your leave request..."
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Supporting Document (Optional)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Attach File (Image or PDF)
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleDocumentChange}
                  className="hidden"
                />
              </label>
              {docName && (
                <div className="inline-flex items-center gap-2 text-xs text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                  <FileText className="w-3.5 h-3.5 text-[#4F46E5]" />
                  <span>{docName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDocName(undefined);
                      setDocDataUrl(undefined);
                      setDocType(undefined);
                    }}
                    className="text-slate-500 hover:text-[#DC2626] ml-1"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {docDataUrl && docType?.startsWith('image/') && (
              <img
                src={docDataUrl}
                alt="Document preview"
                className="mt-3 max-h-44 rounded-lg border border-slate-200 object-contain"
              />
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/employee/leave-history')}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors"
            >
              <CalendarPlus2 className="w-4 h-4" />
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
