import React from 'react';
import { CheckCircle2, Clock, XCircle, AlertCircle, CalendarOff, Banknote } from 'lucide-react';
import { AttendanceStatus, EmploymentStatus, LeaveStatus, PaymentStatus } from '../types/ems';

export const LeaveStatusBadge: React.FC<{ status: LeaveStatus }> = ({ status }) => {
  if (status === 'Approved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Approved
      </span>
    );
  }
  if (status === 'Rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      Pending
    </span>
  );
};

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  if (status === 'Paid') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A] whitespace-nowrap">
        <Banknote className="w-3.5 h-3.5 shrink-0" />
        Paid
      </span>
    );
  }
  if (status === 'Unpaid') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        Unpaid
      </span>
    );
  }
  return <span className="text-xs text-slate-400 whitespace-nowrap">Not Applicable</span>;
};

export const AttendanceStatusBadge: React.FC<{ status: AttendanceStatus }> = ({ status }) => {
  switch (status) {
    case 'Present':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Present
        </span>
      );
    case 'Late':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D97706] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Late
        </span>
      );
    case 'Half Day':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          Half Day
        </span>
      );
    case 'On Leave':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 whitespace-nowrap">
          <CalendarOff className="w-3.5 h-3.5 shrink-0" />
          On Leave
        </span>
      );
    case 'Absent':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          Absent
        </span>
      );
  }
};

export const EmploymentStatusText: React.FC<{ status: EmploymentStatus }> = ({ status }) => {
  if (status === 'Active') {
    return <span className="text-xs font-semibold text-[#16A34A] whitespace-nowrap">Active</span>;
  }
  if (status === 'On Leave') {
    return <span className="text-xs font-semibold text-[#D97706] whitespace-nowrap">On Leave</span>;
  }
  return <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Inactive</span>;
};
