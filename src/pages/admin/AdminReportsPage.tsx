import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { DataTable, TableColumn } from '../../components/DataTable';
import { useAppData } from '../../context/AppDataContext';
import { DEPARTMENTS } from '../../data/initialData';
import {
  exportToCsv,
  formatCurrency,
  formatDateDisplay,
  formatHours,
  formatTimeDisplay,
  getOffsetDateStr,
  getTodayDateStr,
} from '../../lib/helpers';

type ReportType =
  | 'daily_attendance'
  | 'weekly_attendance'
  | 'monthly_attendance'
  | 'employee_summary'
  | 'department_attendance'
  | 'leave_all'
  | 'leave_paid'
  | 'leave_unpaid'
  | 'employee_directory';

const REPORT_OPTIONS: { id: ReportType; label: string }[] = [
  { id: 'daily_attendance', label: 'Daily Attendance Report' },
  { id: 'weekly_attendance', label: 'Weekly Attendance Report' },
  { id: 'monthly_attendance', label: 'Monthly Attendance Report' },
  { id: 'employee_summary', label: 'Employee Attendance Summary' },
  { id: 'department_attendance', label: 'Department-wise Attendance' },
  { id: 'leave_all', label: 'Leave Report' },
  { id: 'leave_paid', label: 'Paid Leave Report' },
  { id: 'leave_unpaid', label: 'Unpaid Leave Report' },
  { id: 'employee_directory', label: 'Employee Directory Report' },
];

interface ReportRow {
  id: string;
  cells: (string | number)[];
}

export const AdminReportsPage: React.FC = () => {
  const { employees, attendance, leaveRequests, companySettings, showToast } = useAppData();

  const [reportType, setReportType] = useState<ReportType>('daily_attendance');
  const [fromDate, setFromDate] = useState(getOffsetDateStr(-30));
  const [toDate, setToDate] = useState(getTodayDateStr());
  const [deptFilter, setDeptFilter] = useState('All');
  const [empFilter, setEmpFilter] = useState('All');

  const departments = useMemo(() => {
    const set = new Set([...DEPARTMENTS, ...employees.map((e) => e.department)]);
    return ['All', ...Array.from(set)];
  }, [employees]);

  const { headers, rows } = useMemo(() => {
    const today = getTodayDateStr();
    const weekStart = getOffsetDateStr(-6);
    const monthPrefix = today.slice(0, 7);

    const filterAtt = (start: string, end: string) =>
      attendance.filter((r) => {
        const inRange = (!start || r.date >= start) && (!end || r.date <= end);
        const matchDept = deptFilter === 'All' || r.department === deptFilter;
        const matchEmp = empFilter === 'All' || r.employeeId === empFilter;
        return inRange && matchDept && matchEmp;
      });

    if (reportType === 'daily_attendance' || reportType === 'weekly_attendance' || reportType === 'monthly_attendance') {
      const start =
        reportType === 'daily_attendance'
          ? today
          : reportType === 'weekly_attendance'
          ? weekStart
          : `${monthPrefix}-01`;
      const end = reportType === 'daily_attendance' ? today : toDate;
      const list = filterAtt(
        reportType === 'daily_attendance' ? today : Math.max(0, start.localeCompare(fromDate)) ? start : fromDate,
        end
      ).sort((a, b) => b.date.localeCompare(a.date));

      return {
        headers: ['Date', 'Employee ID', 'Employee Name', 'Department', 'Check In', 'Check Out', 'Hours', 'Status'],
        rows: list.map(
          (r): ReportRow => ({
            id: r.id,
            cells: [
              r.date,
              r.employeeCode,
              r.employeeName,
              r.department,
              formatTimeDisplay(r.checkInTime),
              formatTimeDisplay(r.checkOutTime),
              formatHours(r.totalHours),
              r.status,
            ],
          })
        ),
      };
    }

    if (reportType === 'employee_summary') {
      const filteredEmps = employees.filter(
        (e) =>
          (deptFilter === 'All' || e.department === deptFilter) &&
          (empFilter === 'All' || e.id === empFilter)
      );
      const scopedAtt = filterAtt(fromDate, toDate);
      return {
        headers: ['Employee ID', 'Name', 'Department', 'Present', 'Late', 'Half Day', 'On Leave', 'Absent', 'Total Hours'],
        rows: filteredEmps.map((emp): ReportRow => {
          const empLogs = scopedAtt.filter((a) => a.employeeId === emp.id);
          const present = empLogs.filter((a) => a.status === 'Present').length;
          const late = empLogs.filter((a) => a.status === 'Late').length;
          const halfDay = empLogs.filter((a) => a.status === 'Half Day').length;
          const onLeave = empLogs.filter((a) => a.status === 'On Leave').length;
          const absent = empLogs.filter((a) => a.status === 'Absent').length;
          const hrs = empLogs.reduce((acc, cur) => acc + (cur.totalHours || 0), 0);
          return {
            id: emp.id,
            cells: [
              emp.employeeCode,
              emp.fullName,
              emp.department,
              present,
              late,
              halfDay,
              onLeave,
              absent,
              formatHours(hrs),
            ],
          };
        }),
      };
    }

    if (reportType === 'department_attendance') {
      const scopedAtt = filterAtt(fromDate, toDate);
      const deptList = departments.filter((d) => d !== 'All' && (deptFilter === 'All' || d === deptFilter));
      return {
        headers: ['Department', 'Employees', 'Present', 'Late', 'On Leave', 'Absent', 'Attendance Rate'],
        rows: deptList.map((dept): ReportRow => {
          const deptEmps = employees.filter((e) => e.department === dept);
          const logs = scopedAtt.filter((a) => a.department === dept);
          const present = logs.filter((a) => a.status === 'Present' || a.status === 'Half Day').length;
          const late = logs.filter((a) => a.status === 'Late').length;
          const onLeave = logs.filter((a) => a.status === 'On Leave').length;
          const absent = logs.filter((a) => a.status === 'Absent').length;
          const rate = logs.length ? Math.round(((present + late) / logs.length) * 100) : 0;
          return {
            id: dept,
            cells: [dept, deptEmps.length, present, late, onLeave, absent, `${rate}%`],
          };
        }),
      };
    }

    if (reportType === 'leave_all' || reportType === 'leave_paid' || reportType === 'leave_unpaid') {
      const list = leaveRequests.filter((l) => {
        const inRange = (!fromDate || l.startDate >= fromDate) && (!toDate || l.startDate <= toDate);
        const matchDept = deptFilter === 'All' || l.department === deptFilter;
        const matchEmp = empFilter === 'All' || l.employeeId === empFilter;
        const matchPay =
          reportType === 'leave_all'
            ? true
            : reportType === 'leave_paid'
            ? l.status === 'Approved' && l.paymentStatus === 'Paid'
            : l.status === 'Approved' && l.paymentStatus === 'Unpaid';
        return inRange && matchDept && matchEmp && matchPay;
      });
      return {
        headers: ['Request ID', 'Employee', 'Department', 'Leave Type', 'From', 'To', 'Days', 'Status', 'Payment'],
        rows: list.map(
          (l): ReportRow => ({
            id: l.id,
            cells: [
              l.requestCode,
              l.employeeName,
              l.department,
              l.leaveType,
              l.startDate,
              l.endDate,
              l.totalDays,
              l.status,
              l.paymentStatus,
            ],
          })
        ),
      };
    }

    // Employee Directory Report
    const dirEmps = employees.filter(
      (e) =>
        (deptFilter === 'All' || e.department === deptFilter) &&
        (empFilter === 'All' || e.id === empFilter)
    );
    return {
      headers: ['Employee ID', 'Full Name', 'Email', 'Department', 'Designation', 'Type', 'Joined', 'Salary', 'Status'],
      rows: dirEmps.map(
        (e): ReportRow => ({
          id: e.id,
          cells: [
            e.employeeCode,
            e.fullName,
            e.email,
            e.department,
            e.designation,
            e.employmentType,
            formatDateDisplay(e.joiningDate),
            formatCurrency(e.salary),
            e.employmentStatus,
          ],
        })
      ),
    };
  }, [attendance, deptFilter, departments, empFilter, employees, fromDate, leaveRequests, reportType, toDate]);

  const columns: TableColumn<ReportRow>[] = headers.map((h, idx) => ({
    key: `col_${idx}`,
    header: h,
    render: (row) => (
      <span className="text-sm text-slate-700 font-mono-num whitespace-nowrap">{row.cells[idx]}</span>
    ),
  }));

  const activeTitle = REPORT_OPTIONS.find((r) => r.id === reportType)?.label || 'Report';

  const handleExportCsv = () => {
    const slug = reportType.replace(/_/g, '-');
    exportToCsv(`${slug}-${getTodayDateStr()}.csv`, headers, rows.map((r) => r.cells));
    showToast(`Exported ${rows.length} row(s) to CSV.`);
  };

  return (
    <AppShell title="Reports & Analytics">
      <div className="space-y-5 print-container">
        {/* Report Selector & Actions */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 no-print">
          <div className="flex flex-wrap gap-1.5">
            {REPORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReportType(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  reportType === opt.id
                    ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Department</label>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d === 'All' ? 'All Departments' : d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Employee</label>
                <select
                  value={empFilter}
                  onChange={(e) => setEmpFilter(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="All">All Employees</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.employeeCode} — {e.fullName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={rows.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                <Printer className="w-4 h-4" />
                Print Report
              </button>
            </div>
          </div>
        </div>

        {/* Report Header (Visible in Print & Screen) */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">{companySettings.companyName}</p>
            <h2 className="text-lg font-semibold text-slate-900">{activeTitle}</h2>
          </div>
          <div className="text-right text-xs text-slate-500 font-mono-num">
            <p>{rows.length} records</p>
            <p>
              {fromDate} to {toDate}
            </p>
          </div>
        </div>

        <DataTable columns={columns} data={rows} rowKey={(r) => r.id} compact />
      </div>
    </AppShell>
  );
};
