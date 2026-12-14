export type UserRole = 'admin' | 'employee';

export type EmploymentStatus = 'Active' | 'On Leave' | 'Inactive';
export type EmploymentType = 'Full-Time' | 'Part-Time' | 'Contract' | 'Intern';
export type Gender = 'Male' | 'Female' | 'Non-Binary' | 'Prefer not to say';

export interface UserAccount {
  id: string;
  employeeId?: string;
  email: string;
  name: string;
  role: UserRole;
  /**
   * Demo-only client-side hash (never plain-text). Not intended as production security.
   */
  passwordHash: string;
  avatar: string;
  createdAt: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  gender: Gender;
  dateOfBirth: string;
  address: string;
  department: string;
  designation: string;
  joiningDate: string;
  employmentType: EmploymentType;
  employmentStatus: EmploymentStatus;
  salary: number;
  profilePhoto: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
  paidLeaveBalance: number;
  workNotes: EmployeePersonalNote[];
  createdAt: string;
  updatedAt: string;
}

export interface EmployeePersonalNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Half Day' | 'On Leave';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  date: string; // YYYY-MM-DD
  checkInTime: string | null; // ISO string
  checkOutTime: string | null; // ISO string
  totalHours: number;
  status: AttendanceStatus;
  checkInPhoto?: string; // base64 JPEG from live camera
  checkOutPhoto?: string; // base64 JPEG from live camera
  note?: string;
  correctedByAdmin?: boolean;
  updatedAt: string;
}

export type LeaveType =
  | 'Casual Leave'
  | 'Sick Leave'
  | 'Earned Leave'
  | 'Personal Leave'
  | 'Emergency Leave'
  | 'Unpaid Leave';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';
export type PaymentStatus = 'Paid' | 'Unpaid' | 'Not Applicable';

export interface LeaveRequest {
  id: string;
  requestCode: string;
  employeeId: string;
  employeeCode: string;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  reason: string;
  documentName?: string;
  documentDataUrl?: string;
  documentType?: string;
  status: LeaveStatus;
  paymentStatus: PaymentStatus;
  adminRemark?: string;
  requestDate: string; // YYYY-MM-DD
  reviewedAt?: string;
  reviewedBy?: string;
}

export type NotificationType = 'info' | 'success' | 'warning' | 'danger';

export interface AppNotification {
  id: string;
  recipientRole: UserRole;
  recipientEmployeeId?: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface CompanySettings {
  companyName: string;
  companyTagline: string;
  companyLogo: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  industry: string;
  workStartTime: string; // "09:00"
  workEndTime: string; // "18:00"
  lateThresholdMinutes: number; // e.g. 15 mins after workStartTime
  halfDayHours: number; // e.g. 4 hours
  defaultPaidLeaveAllowance: number; // e.g. 18 days/year
  allowPastDateLeave: boolean;
  workingDays: string[];
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Policy' | 'General' | 'HR Update' | 'Event';
  publishedAt: string;
  author: string;
}

export interface ActivityLog {
  id: string;
  actorName: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface EmployeePreferences {
  compactTables: boolean;
  showWelcomeTips: boolean;
}


export type ProjectStatus = 'Planning' | 'In Progress' | 'On Hold' | 'Completed';
export interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  managerId: string;
  employeeIds: string[];
  createdAt: string;
  updatedAt: string;
}
