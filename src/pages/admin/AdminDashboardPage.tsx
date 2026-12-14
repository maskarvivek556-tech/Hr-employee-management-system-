import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Banknote,
  CalendarCheck2,
  CalendarClock,
  CalendarOff,
  FileBarChart2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { StatCard } from '../../components/StatCard';
import {
  DepartmentDistributionChart,
  MonthlyAttendanceChart,
  WeeklyAttendanceChart,
} from '../../components/Charts';
import { LeaveStatusBadge, PaymentStatusBadge } from '../../components/LeaveStatusBadge';
import { Avatar } from '../../components/Avatar';
import { useAppData } from '../../context/AppDataContext';
import { buildMonthlyAttendanceTrend, buildWeeklyAttendanceSeries } from '../../lib/attendance';
import { formatDateDisplay, formatRelativeTime, getTodayDateStr } from '../../lib/helpers';

export const AdminDashboardPage: React.FC = () => {
  const { employees, attendance, leaveRequests, activityLogs } = useAppData();
  const navigate = useNavigate();
  const today = getTodayDateStr();

  const stats = useMemo(() => {
    const totalEmployees = employees.length;
    const todayRecords = attendance.filter((a) => a.date === today);

    const presentToday = todayRecords.filter(
      (a) => a.status === 'Present' || a.status === 'Late' || a.status === 'Half Day'
    ).length;

    const onLeaveToday = todayRecords.filter((a) => a.status === 'On Leave').length;
    const explicitAbsentToday = todayRecords.filter((a) => a.status === 'Absent').length;
    const absentToday = Math.max(
      explicitAbsentToday,
      Math.max(0, totalEmployees - presentToday - onLeaveToday)
    );

    const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length;
    const paidLeaves = leaveRequests.filter(
      (l) => l.status === 'Approved' && l.paymentStatus === 'Paid'
    ).length;
    const unpaidLeaves = leaveRequests.filter(
      (l) => l.status === 'Approved' && l.paymentStatus === 'Unpaid'
    ).length;

    return {
      totalEmployees,
      presentToday,
      absentToday,
      onLeaveToday,
      pendingLeaves,
      paidLeaves,
      unpaidLeaves,
      lateToday: todayRecords.filter((a) => a.status === 'Late').length,
    };
  }, [attendance, employees.length, leaveRequests, today]);

  const weeklySeries = useMemo(
    () => buildWeeklyAttendanceSeries(attendance, employees.length),
    [attendance, employees.length]
  );

  const monthlyTrend = useMemo(() => buildMonthlyAttendanceTrend(attendance), [attendance]);

  const departmentDist = useMemo(() => {
    const counts = new Map<string, number>();
    employees.forEach((emp) => {
      counts.set(emp.department, (counts.get(emp.department) || 0) + 1);
    });
    const total = employees.length || 1;
    return Array.from(counts.entries())
      .map(([department, count]) => ({
        department,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [employees]);

  const recentLeaves = useMemo(
    () =>
      [...leaveRequests]
        .sort((a, b) => b.requestDate.localeCompare(a.requestDate))
        .slice(0, 5),
    [leaveRequests]
  );

  const attendanceRateToday = stats.totalEmployees
    ? Math.round((stats.presentToday / stats.totalEmployees) * 100)
    : 0;

  return (
    <AppShell title="Admin Dashboard">
      <div className="space-y-6">
        {/* Top Quick Actions & Today's Summary */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5">
          <div>
            <p className="text-xs text-slate-500">{formatDateDisplay(today)} · Workforce Overview</p>
            <h2 className="text-lg font-semibold text-slate-900 mt-0.5">
              {attendanceRateToday}% Workforce Checked In Today
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/admin/employees?add=1')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              Add Employee
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/attendance')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <CalendarCheck2 className="w-4 h-4" />
              Attendance Log
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/leaves')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <CalendarClock className="w-4 h-4" />
              Review Leaves
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/reports')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileBarChart2 className="w-4 h-4" />
              Export Reports
            </button>
          </div>
        </div>

        {/* 7 Required KPI Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Total Employees"
            value={stats.totalEmployees}
            subtext="Active & enrolled personnel"
            icon={Users}
            tone="indigo"
            onClick={() => navigate('/admin/employees')}
          />
          <StatCard
            label="Present Today"
            value={stats.presentToday}
            subtext={`${stats.lateToday} late arrivals today`}
            icon={UserCheck}
            tone="success"
            onClick={() => navigate('/admin/attendance')}
          />
          <StatCard
            label="Absent Today"
            value={stats.absentToday}
            subtext="Not checked in or absent"
            icon={UserX}
            tone="danger"
            onClick={() => navigate('/admin/attendance')}
          />
          <StatCard
            label="Employees on Leave"
            value={stats.onLeaveToday}
            subtext="Approved leave today"
            icon={CalendarOff}
            tone="slate"
            onClick={() => navigate('/admin/leaves')}
          />
          <StatCard
            label="Pending Leave Requests"
            value={stats.pendingLeaves}
            subtext="Awaiting admin decision"
            icon={CalendarClock}
            tone="warning"
            onClick={() => navigate('/admin/leaves')}
          />
          <StatCard
            label="Paid Leaves"
            value={stats.paidLeaves}
            subtext="Approved paid requests"
            icon={Banknote}
            tone="success"
            onClick={() => navigate('/admin/reports')}
          />
          <StatCard
            label="Unpaid Leaves"
            value={stats.unpaidLeaves}
            subtext="Approved unpaid requests"
            icon={CalendarOff}
            tone="slate"
            onClick={() => navigate('/admin/reports')}
          />
          <StatCard
            label="Today's Attendance Rate"
            value={`${attendanceRateToday}%`}
            subtext={`${stats.presentToday} of ${stats.totalEmployees} present`}
            icon={CalendarCheck2}
            tone="indigo"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Weekly Attendance Overview</h3>
                <p className="text-xs text-slate-500">Last 7 calendar days breakdown</p>
              </div>
            </div>
            <WeeklyAttendanceChart data={weeklySeries} />
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Monthly Attendance Rate</h3>
                <p className="text-xs text-slate-500">4-week rolling attendance percentage</p>
              </div>
            </div>
            <MonthlyAttendanceChart data={monthlyTrend} />
          </section>
        </div>

        {/* Department Distribution + Recent Leave Requests + Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-semibold text-slate-900">Department Distribution</h3>
            <p className="text-xs text-slate-500 mb-5">Headcount share across departments</p>
            <DepartmentDistributionChart items={departmentDist} />
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Recent Leave Requests</h3>
                <p className="text-xs text-slate-500">Latest employee leave submissions</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/admin/leaves')}
                className="text-xs font-semibold text-[#4F46E5] hover:underline"
              >
                Manage all
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {recentLeaves.map((leave) => {
                const emp = employees.find((e) => e.id === leave.employeeId);
                return (
                  <div key={leave.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar src={emp?.profilePhoto} name={leave.employeeName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{leave.employeeName}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {leave.leaveType} · {leave.totalDays}d ({formatDateDisplay(leave.startDate)})
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-0.5">
                      <LeaveStatusBadge status={leave.status} />
                      <div>
                        <PaymentStatusBadge status={leave.paymentStatus} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-semibold text-slate-900">Recent Employee Activities</h3>
            <p className="text-xs text-slate-500 mb-4">Live audit log from LocalStorage</p>
            <div className="divide-y divide-slate-100">
              {activityLogs.slice(0, 6).map((act) => (
                <div key={act.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-800 truncate">{act.action}</p>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {formatRelativeTime(act.timestamp)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {act.actorName} — {act.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
};
