import {
  ActivityLog,
  Announcement,
  AppNotification,
  AttendanceRecord,
  CompanySettings,
  Employee,
  LeaveRequest,
  UserAccount,
} from '../types/ems';
import { hashDemoPassword } from '../lib/auth';
import { getOffsetDateStr, getTodayDateStr } from '../lib/helpers';

export const COMPANY_LOGO_ASSET = '/src/assets/images/company_logo_mark_1794807796724.jpg';
export const ADMIN_AVATAR_ASSET = '/src/assets/images/avatar_admin_1794807796931.jpg';
export const EMP_ONE_AVATAR_ASSET = '/src/assets/images/avatar_emp_one_1794807797294.jpg';
export const EMP_TWO_AVATAR_ASSET = '/src/assets/images/avatar_emp_two_1794807797823.jpg';
export const EMP_THREE_AVATAR_ASSET = '/src/assets/images/avatar_emp_three_1794807798867.jpg';

export const DEPARTMENTS = [
  'Engineering',
  'Product Design',
  'Operations',
  'People & HR',
  'Finance',
  'Customer Success',
];

export function createInitialCompanySettings(): CompanySettings {
  return {
    companyName: 'Northstar Systems Inc.',
    companyTagline: 'Precision Workforce & Operations Platform',
    companyLogo: COMPANY_LOGO_ASSET,
    companyEmail: 'people@northstarsystems.io',
    companyPhone: '+1 (415) 890-4420',
    companyAddress: '450 Mission Street, Suite 1200, San Francisco, CA 94105',
    industry: 'Enterprise Software & Cloud Infrastructure',
    workStartTime: '09:00',
    workEndTime: '18:00',
    lateThresholdMinutes: 15,
    halfDayHours: 4,
    defaultPaidLeaveAllowance: 18,
    allowPastDateLeave: false,
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  };
}

export function createInitialEmployees(): Employee[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'emp_1',
      employeeCode: 'EMP-1001',
      fullName: 'Daniel Mercer',
      email: 'employee@company.com',
      phone: '+1 (415) 602-1184',
      gender: 'Male',
      dateOfBirth: '1994-06-14',
      address: '742 Evergreen Terrace, Apt 4B, San Francisco, CA',
      department: 'Engineering',
      designation: 'Senior Frontend Engineer',
      joiningDate: '2023-03-15',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 128000,
      profilePhoto: EMP_ONE_AVATAR_ASSET,
      emergencyContactName: 'Clara Mercer',
      emergencyContactPhone: '+1 (415) 602-8890',
      emergencyContactRelation: 'Spouse',
      paidLeaveBalance: 14,
      workNotes: [
        {
          id: 'note_1',
          title: 'Q4 UI Audit Checklist',
          content: 'Verify responsive breakpoint spacing across employee tables and attendance dialogs.',
          updatedAt: now,
        },
      ],
      createdAt: '2023-03-15T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_2',
      employeeCode: 'EMP-1002',
      fullName: 'Hannah Lin',
      email: 'hannah.lin@company.com',
      phone: '+1 (415) 718-3321',
      gender: 'Female',
      dateOfBirth: '1993-11-02',
      address: '218 Valencia St, San Francisco, CA',
      department: 'Product Design',
      designation: 'Lead Product Designer',
      joiningDate: '2022-08-01',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 124000,
      profilePhoto: EMP_TWO_AVATAR_ASSET,
      emergencyContactName: 'David Lin',
      emergencyContactPhone: '+1 (415) 718-9941',
      emergencyContactRelation: 'Brother',
      paidLeaveBalance: 16,
      workNotes: [],
      createdAt: '2022-08-01T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_3',
      employeeCode: 'EMP-1003',
      fullName: 'Marcus Vance',
      email: 'marcus.vance@company.com',
      phone: '+1 (415) 543-9082',
      gender: 'Male',
      dateOfBirth: '1989-02-22',
      address: '905 Howard St, Suite 3, San Francisco, CA',
      department: 'Operations',
      designation: 'Operations Manager',
      joiningDate: '2021-11-10',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 118000,
      profilePhoto: EMP_THREE_AVATAR_ASSET,
      emergencyContactName: 'Julia Vance',
      emergencyContactPhone: '+1 (415) 543-1120',
      emergencyContactRelation: 'Spouse',
      paidLeaveBalance: 12,
      workNotes: [],
      createdAt: '2021-11-10T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_4',
      employeeCode: 'EMP-1004',
      fullName: 'Priya Nair',
      email: 'priya.nair@company.com',
      phone: '+1 (415) 881-4456',
      gender: 'Female',
      dateOfBirth: '1995-09-19',
      address: '1340 Bush St, San Francisco, CA',
      department: 'Engineering',
      designation: 'Platform Engineer',
      joiningDate: '2024-01-08',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 132000,
      profilePhoto: '',
      emergencyContactName: 'Arjun Nair',
      emergencyContactPhone: '+1 (415) 881-0021',
      emergencyContactRelation: 'Father',
      paidLeaveBalance: 15,
      workNotes: [],
      createdAt: '2024-01-08T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_5',
      employeeCode: 'EMP-1005',
      fullName: 'Lucas Brooks',
      email: 'lucas.brooks@company.com',
      phone: '+1 (415) 392-7741',
      gender: 'Male',
      dateOfBirth: '1991-04-28',
      address: '512 Polk St, San Francisco, CA',
      department: 'Finance',
      designation: 'Financial Controller',
      joiningDate: '2022-05-16',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 115000,
      profilePhoto: '',
      emergencyContactName: 'Emily Brooks',
      emergencyContactPhone: '+1 (415) 392-5510',
      emergencyContactRelation: 'Sister',
      paidLeaveBalance: 11,
      workNotes: [],
      createdAt: '2022-05-16T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_6',
      employeeCode: 'EMP-1006',
      fullName: 'Sophia Alvarez',
      email: 'sophia.alvarez@company.com',
      phone: '+1 (415) 904-6612',
      gender: 'Female',
      dateOfBirth: '1996-12-07',
      address: '89 Guerrero St, San Francisco, CA',
      department: 'Customer Success',
      designation: 'Enterprise CSM',
      joiningDate: '2023-09-04',
      employmentType: 'Full-Time',
      employmentStatus: 'On Leave',
      salary: 94000,
      profilePhoto: '',
      emergencyContactName: 'Carlos Alvarez',
      emergencyContactPhone: '+1 (415) 904-1188',
      emergencyContactRelation: 'Brother',
      paidLeaveBalance: 13,
      workNotes: [],
      createdAt: '2023-09-04T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_7',
      employeeCode: 'EMP-1007',
      fullName: 'Noah Takahashi',
      email: 'noah.takahashi@company.com',
      phone: '+1 (415) 224-5190',
      gender: 'Male',
      dateOfBirth: '1992-07-11',
      address: '1650 Pine St, San Francisco, CA',
      department: 'Engineering',
      designation: 'QA Automation Lead',
      joiningDate: '2023-06-12',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 112000,
      profilePhoto: '',
      emergencyContactName: 'Kenji Takahashi',
      emergencyContactPhone: '+1 (415) 224-3011',
      emergencyContactRelation: 'Father',
      paidLeaveBalance: 17,
      workNotes: [],
      createdAt: '2023-06-12T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_8',
      employeeCode: 'EMP-1008',
      fullName: 'Amara Okafor',
      email: 'amara.okafor@company.com',
      phone: '+1 (415) 478-9210',
      gender: 'Female',
      dateOfBirth: '1994-03-25',
      address: '402 Hayes St, San Francisco, CA',
      department: 'People & HR',
      designation: 'Talent Partner',
      joiningDate: '2024-02-19',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 92000,
      profilePhoto: '',
      emergencyContactName: 'Chidi Okafor',
      emergencyContactPhone: '+1 (415) 478-1140',
      emergencyContactRelation: 'Spouse',
      paidLeaveBalance: 18,
      workNotes: [],
      createdAt: '2024-02-19T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_9',
      employeeCode: 'EMP-1009',
      fullName: 'Ethan Gallagher',
      email: 'ethan.gallagher@company.com',
      phone: '+1 (415) 619-3304',
      gender: 'Male',
      dateOfBirth: '1997-08-30',
      address: '2810 Bryant St, San Francisco, CA',
      department: 'Product Design',
      designation: 'UX Researcher',
      joiningDate: '2024-07-01',
      employmentType: 'Contract',
      employmentStatus: 'Active',
      salary: 88000,
      profilePhoto: '',
      emergencyContactName: 'Maeve Gallagher',
      emergencyContactPhone: '+1 (415) 619-7721',
      emergencyContactRelation: 'Mother',
      paidLeaveBalance: 16,
      workNotes: [],
      createdAt: '2024-07-01T09:00:00.000Z',
      updatedAt: now,
    },
    {
      id: 'emp_10',
      employeeCode: 'EMP-1010',
      fullName: 'Chloe Bennett',
      email: 'chloe.bennett@company.com',
      phone: '+1 (415) 751-0842',
      gender: 'Female',
      dateOfBirth: '1990-10-16',
      address: '620 Townsend St, San Francisco, CA',
      department: 'Operations',
      designation: 'Workplace Coordinator',
      joiningDate: '2022-01-24',
      employmentType: 'Full-Time',
      employmentStatus: 'Active',
      salary: 84000,
      profilePhoto: '',
      emergencyContactName: 'Robert Bennett',
      emergencyContactPhone: '+1 (415) 751-9902',
      emergencyContactRelation: 'Father',
      paidLeaveBalance: 15,
      workNotes: [],
      createdAt: '2022-01-24T09:00:00.000Z',
      updatedAt: now,
    },
  ];
}

export function createInitialUsers(employees: Employee[]): UserAccount[] {
  const adminAccount: UserAccount = {
    id: 'usr_admin',
    email: 'admin@company.com',
    name: 'Elena Vance',
    role: 'admin',
    passwordHash: hashDemoPassword('Admin@123'),
    avatar: ADMIN_AVATAR_ASSET,
    createdAt: '2021-01-10T08:00:00.000Z',
  };

  const employeeAccounts: UserAccount[] = employees.map((emp, idx) => ({
    id: `usr_${emp.id}`,
    employeeId: emp.id,
    email: emp.email,
    name: emp.fullName,
    role: 'employee',
    passwordHash: hashDemoPassword(idx === 0 ? 'Employee@123' : 'Welcome@123'),
    avatar: emp.profilePhoto,
    createdAt: emp.createdAt,
  }));

  return [adminAccount, ...employeeAccounts];
}

export function createInitialAttendance(employees: Employee[]): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const today = getTodayDateStr();

  // Generate 14 days of realistic historical attendance for employees
  for (let dayOffset = -13; dayOffset <= 0; dayOffset += 1) {
    const dateStr = getOffsetDateStr(dayOffset);
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const weekday = dt.getDay();
    if (weekday === 0 || weekday === 6) continue; // skip weekends for baseline history

    employees.forEach((emp, empIdx) => {
      // Leave emp_1 (demo employee) open on TODAY so the user can test Live Camera Check-In right away!
      if (dayOffset === 0 && emp.id === 'emp_1') {
        return;
      }

      // Sophia Alvarez (emp_6) is On Leave today and yesterday
      if (emp.id === 'emp_6' && dayOffset >= -1) {
        records.push({
          id: `att_${emp.id}_${dateStr}`,
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkInTime: null,
          checkOutTime: null,
          totalHours: 0,
          status: 'On Leave',
          note: 'Approved Earned Leave',
          updatedAt: `${dateStr}T09:00:00.000Z`,
        });
        return;
      }

      // Simulate occasional absences / late arrivals deterministically
      const pattern = (Math.abs(dayOffset) + empIdx) % 11;

      if (dayOffset === 0) {
        // Today's live snapshot for other 8 employees
        if (emp.id === 'emp_9') {
          // Leave Ethan Gallagher absent today for dashboard metric variety
          records.push({
            id: `att_${emp.id}_${today}`,
            employeeId: emp.id,
            employeeCode: emp.employeeCode,
            employeeName: emp.fullName,
            department: emp.department,
            date: today,
            checkInTime: null,
            checkOutTime: null,
            totalHours: 0,
            status: 'Absent',
            updatedAt: `${today}T10:30:00.000Z`,
          });
          return;
        }
        const isLate = emp.id === 'emp_5' || emp.id === 'emp_7';
        const checkInHour = isLate ? '09:34:00' : '08:54:00';
        const hasCheckedOut = empIdx % 3 === 0;
        records.push({
          id: `att_${emp.id}_${today}`,
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department,
          date: today,
          checkInTime: `${today}T${checkInHour}`,
          checkOutTime: hasCheckedOut ? `${today}T17:45:00` : null,
          totalHours: hasCheckedOut ? (isLate ? 8.18 : 8.85) : 0,
          status: isLate ? 'Late' : 'Present',
          updatedAt: `${today}T${checkInHour}`,
        });
        return;
      }

      if (pattern === 9) {
        records.push({
          id: `att_${emp.id}_${dateStr}`,
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkInTime: null,
          checkOutTime: null,
          totalHours: 0,
          status: 'Absent',
          updatedAt: `${dateStr}T18:00:00.000Z`,
        });
      } else if (pattern === 7) {
        records.push({
          id: `att_${emp.id}_${dateStr}`,
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkInTime: `${dateStr}T09:05:00`,
          checkOutTime: `${dateStr}T13:00:00`,
          totalHours: 3.92,
          status: 'Half Day',
          updatedAt: `${dateStr}T13:00:00.000Z`,
        });
      } else if (pattern === 4 || pattern === 8) {
        records.push({
          id: `att_${emp.id}_${dateStr}`,
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkInTime: `${dateStr}T09:28:00`,
          checkOutTime: `${dateStr}T18:12:00`,
          totalHours: 8.73,
          status: 'Late',
          updatedAt: `${dateStr}T18:12:00.000Z`,
        });
      } else {
        records.push({
          id: `att_${emp.id}_${dateStr}`,
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department,
          date: dateStr,
          checkInTime: `${dateStr}T08:52:00`,
          checkOutTime: `${dateStr}T17:58:00`,
          totalHours: 9.1,
          status: 'Present',
          updatedAt: `${dateStr}T17:58:00.000Z`,
        });
      }
    });
  }

  return records;
}

export function createInitialLeaveRequests(): LeaveRequest[] {
  return [
    {
      id: 'lv_1',
      requestCode: 'LV-2026-101',
      employeeId: 'emp_6',
      employeeCode: 'EMP-1006',
      employeeName: 'Sophia Alvarez',
      department: 'Customer Success',
      leaveType: 'Earned Leave',
      startDate: getOffsetDateStr(-1),
      endDate: getOffsetDateStr(1),
      totalDays: 3,
      reason: 'Scheduled family travel out of state.',
      status: 'Approved',
      paymentStatus: 'Paid',
      adminRemark: 'Approved with full paid balance deduction. Enjoy your trip.',
      requestDate: getOffsetDateStr(-6),
      reviewedAt: getOffsetDateStr(-5),
      reviewedBy: 'Elena Vance',
    },
    {
      id: 'lv_2',
      requestCode: 'LV-2026-102',
      employeeId: 'emp_1',
      employeeCode: 'EMP-1001',
      employeeName: 'Daniel Mercer',
      department: 'Engineering',
      leaveType: 'Casual Leave',
      startDate: getOffsetDateStr(5),
      endDate: getOffsetDateStr(6),
      totalDays: 2,
      reason: 'Attending a close family ceremony.',
      status: 'Pending',
      paymentStatus: 'Not Applicable',
      requestDate: getOffsetDateStr(-1),
    },
    {
      id: 'lv_3',
      requestCode: 'LV-2026-103',
      employeeId: 'emp_4',
      employeeCode: 'EMP-1004',
      employeeName: 'Priya Nair',
      department: 'Engineering',
      leaveType: 'Sick Leave',
      startDate: getOffsetDateStr(-9),
      endDate: getOffsetDateStr(-8),
      totalDays: 2,
      reason: 'Seasonal flu recovery and rest.',
      status: 'Approved',
      paymentStatus: 'Paid',
      adminRemark: 'Marked as Paid Sick Leave.',
      requestDate: getOffsetDateStr(-10),
      reviewedAt: getOffsetDateStr(-9),
      reviewedBy: 'Elena Vance',
    },
    {
      id: 'lv_4',
      requestCode: 'LV-2026-104',
      employeeId: 'emp_5',
      employeeCode: 'EMP-1005',
      employeeName: 'Lucas Brooks',
      department: 'Finance',
      leaveType: 'Personal Leave',
      startDate: getOffsetDateStr(3),
      endDate: getOffsetDateStr(4),
      totalDays: 2,
      reason: 'Home maintenance and utility inspection appointment.',
      status: 'Pending',
      paymentStatus: 'Not Applicable',
      requestDate: getTodayDateStr(),
    },
    {
      id: 'lv_5',
      requestCode: 'LV-2026-105',
      employeeId: 'emp_9',
      employeeCode: 'EMP-1009',
      employeeName: 'Ethan Gallagher',
      department: 'Product Design',
      leaveType: 'Unpaid Leave',
      startDate: getOffsetDateStr(-12),
      endDate: getOffsetDateStr(-11),
      totalDays: 2,
      reason: 'Extended personal travel beyond quarterly allowance.',
      status: 'Approved',
      paymentStatus: 'Unpaid',
      adminRemark: 'Approved as Unpaid Leave per contractor policy.',
      requestDate: getOffsetDateStr(-15),
      reviewedAt: getOffsetDateStr(-14),
      reviewedBy: 'Elena Vance',
    },
    {
      id: 'lv_6',
      requestCode: 'LV-2026-106',
      employeeId: 'emp_1',
      employeeCode: 'EMP-1001',
      employeeName: 'Daniel Mercer',
      department: 'Engineering',
      leaveType: 'Earned Leave',
      startDate: getOffsetDateStr(-20),
      endDate: getOffsetDateStr(-18),
      totalDays: 3,
      reason: 'Long weekend personal trip.',
      status: 'Rejected',
      paymentStatus: 'Not Applicable',
      adminRemark: 'Critical sprint release window; please reschedule to next cycle.',
      requestDate: getOffsetDateStr(-24),
      reviewedAt: getOffsetDateStr(-22),
      reviewedBy: 'Elena Vance',
    },
  ];
}

export function createInitialAnnouncements(): Announcement[] {
  return [
    {
      id: 'ann_1',
      title: 'Q4 Performance & Attendance Calibration',
      content: 'Department leads will finalize quarterly attendance and leave reviews by the 25th of this month. Please ensure all pending leave requests are submitted in advance.',
      category: 'Policy',
      publishedAt: getOffsetDateStr(-2),
      author: 'Elena Vance · People & HR',
    },
    {
      id: 'ann_2',
      title: 'Live Camera Check-In Verification Enabled',
      content: 'Daily employee check-in and check-out now include live device camera verification to streamline workplace security and remote shift validation.',
      category: 'HR Update',
      publishedAt: getOffsetDateStr(-5),
      author: 'Operations Security',
    },
    {
      id: 'ann_3',
      title: 'Winter Wellness & Paid Time Off Reminder',
      content: 'Full-time staff carry up to 5 unused paid leave days into Q1. Check your Paid Leave Balance on your dashboard before booking year-end travel.',
      category: 'General',
      publishedAt: getOffsetDateStr(-8),
      author: 'People Operations',
    },
  ];
}

export function createInitialNotifications(): AppNotification[] {
  const now = Date.now();
  return [
    {
      id: 'notif_init_1',
      recipientRole: 'admin',
      title: 'New Leave Request',
      message: 'Lucas Brooks (Finance) requested 2 days of Personal Leave.',
      type: 'warning',
      read: false,
      link: '/admin/leaves',
      createdAt: new Date(now - 1000 * 60 * 35).toISOString(),
    },
    {
      id: 'notif_init_2',
      recipientRole: 'admin',
      title: 'Pending Leave Approval',
      message: 'Daniel Mercer (Engineering) submitted LV-2026-102 for 2 days.',
      type: 'info',
      read: false,
      link: '/admin/leaves',
      createdAt: new Date(now - 1000 * 60 * 180).toISOString(),
    },
    {
      id: 'notif_init_3',
      recipientRole: 'employee',
      recipientEmployeeId: 'emp_1',
      title: 'Leave Request Submitted',
      message: 'Your Casual Leave request (LV-2026-102) is pending Admin review.',
      type: 'info',
      read: false,
      link: '/employee/leave-history',
      createdAt: new Date(now - 1000 * 60 * 190).toISOString(),
    },
    {
      id: 'notif_init_4',
      recipientRole: 'employee',
      recipientEmployeeId: 'emp_1',
      title: 'Admin Remark on LV-2026-106',
      message: 'Elena Vance reviewed your Earned Leave request: Critical sprint release window; please reschedule.',
      type: 'danger',
      read: true,
      link: '/employee/leave-history',
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString(),
    },
  ];
}

export function createInitialActivityLogs(): ActivityLog[] {
  const now = Date.now();
  return [
    {
      id: 'act_1',
      actorName: 'Lucas Brooks',
      action: 'Submitted Leave Request',
      detail: 'Personal Leave (2 days) · LV-2026-104',
      timestamp: new Date(now - 1000 * 60 * 35).toISOString(),
    },
    {
      id: 'act_2',
      actorName: 'Hannah Lin',
      action: 'Checked In',
      detail: 'Product Design · Verified at 08:54 AM',
      timestamp: new Date(now - 1000 * 60 * 140).toISOString(),
    },
    {
      id: 'act_3',
      actorName: 'Noah Takahashi',
      action: 'Late Check-In Recorded',
      detail: 'Engineering · 09:34 AM (threshold 09:15 AM)',
      timestamp: new Date(now - 1000 * 60 * 110).toISOString(),
    },
    {
      id: 'act_4',
      actorName: 'Elena Vance',
      action: 'Approved Leave Request',
      detail: 'Sophia Alvarez · Paid Earned Leave (3 days)',
      timestamp: new Date(now - 1000 * 60 * 60 * 18).toISOString(),
    },
  ];
}
