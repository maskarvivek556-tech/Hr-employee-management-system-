import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Edit3, Eye, Plus, Trash2, Upload, Users } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { Avatar } from '../../components/Avatar';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, TableColumn } from '../../components/DataTable';
import { EmptyState } from '../../components/EmptyState';
import { EmploymentStatusText } from '../../components/LeaveStatusBadge';
import { Modal } from '../../components/Modal';
import { AddEmployeeInput, useAppData } from '../../context/AppDataContext';
import { DEPARTMENTS } from '../../data/initialData';
import {
  formatCurrency,
  formatDateDisplay,
  generateNextEmployeeCode,
  getTodayDateStr,
  isValidEmail,
  isValidPhone,
} from '../../lib/helpers';
import { Employee } from '../../types/ems';

interface EmployeeFormState extends AddEmployeeInput {
  employeeCodeDisplay: string;
}

function buildBlankForm(nextCode: string): EmployeeFormState {
  return {
    employeeCodeDisplay: nextCode,
    fullName: '',
    email: '',
    password: '',
    phone: '',
    gender: 'Male',
    dateOfBirth: '1995-01-01',
    address: '',
    department: DEPARTMENTS[0],
    designation: '',
    joiningDate: getTodayDateStr(),
    employmentType: 'Full-Time',
    employmentStatus: 'Active',
    salary: 85000,
    profilePhoto: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: 'Spouse',
  };
}

export const EmployeesPage: React.FC = () => {
  const { employees, attendance, leaveRequests, addEmployee, updateEmployee, deleteEmployee, showToast } =
    useAppData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortKey, setSortKey] = useState('employeeCode');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);

  const [formState, setFormState] = useState<EmployeeFormState>(() =>
    buildBlankForm(generateNextEmployeeCode(employees))
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      openAddModal();
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const openAddModal = () => {
    setEditingEmployee(null);
    setFormState(buildBlankForm(generateNextEmployeeCode(employees)));
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormState({
      employeeCodeDisplay: emp.employeeCode,
      fullName: emp.fullName,
      email: emp.email,
      password: '',
      phone: emp.phone,
      gender: emp.gender,
      dateOfBirth: emp.dateOfBirth,
      address: emp.address,
      department: emp.department,
      designation: emp.designation,
      joiningDate: emp.joiningDate,
      employmentType: emp.employmentType,
      employmentStatus: emp.employmentStatus,
      salary: emp.salary,
      profilePhoto: emp.profilePhoto,
      emergencyContactName: emp.emergencyContactName,
      emergencyContactPhone: emp.emergencyContactPhone,
      emergencyContactRelation: emp.emergencyContactRelation,
    });
    setFormError('');
    setFormOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => ({ ...prev, profilePhoto: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formState.fullName.trim()) return setFormError('Full Name is required.');
    if (!isValidEmail(formState.email)) return setFormError('Please enter a valid email address.');
    if (!editingEmployee && formState.password.length < 6) {
      return setFormError('Initial password must be at least 6 characters.');
    }
    if (!isValidPhone(formState.phone)) return setFormError('Please enter a valid phone number.');
    if (!formState.designation.trim()) return setFormError('Designation is required.');
    if (!formState.joiningDate) return setFormError('Joining Date is required.');
    if (!formState.address.trim()) return setFormError('Address is required.');
    if (!formState.emergencyContactName.trim() || !isValidPhone(formState.emergencyContactPhone)) {
      return setFormError('Valid Emergency Contact name and phone number are required.');
    }

    if (editingEmployee) {
      const res = updateEmployee(editingEmployee.id, {
        fullName: formState.fullName.trim(),
        email: formState.email.trim().toLowerCase(),
        phone: formState.phone.trim(),
        gender: formState.gender,
        dateOfBirth: formState.dateOfBirth,
        address: formState.address.trim(),
        department: formState.department,
        designation: formState.designation.trim(),
        joiningDate: formState.joiningDate,
        employmentType: formState.employmentType,
        employmentStatus: formState.employmentStatus,
        salary: Number(formState.salary) || 0,
        profilePhoto: formState.profilePhoto,
        emergencyContactName: formState.emergencyContactName.trim(),
        emergencyContactPhone: formState.emergencyContactPhone.trim(),
        emergencyContactRelation: formState.emergencyContactRelation.trim(),
      });
      if (!res.ok) return setFormError(res.error);
      showToast(`${formState.fullName} updated successfully.`);
      setFormOpen(false);
    } else {
      const res = addEmployee(formState);
      if (!res.ok) return setFormError(res.error);
      showToast(`${res.employee.fullName} (${res.employee.employeeCode}) created with login access.`);
      setFormOpen(false);
    }
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const departments = useMemo(() => {
    const set = new Set([...DEPARTMENTS, ...employees.map((e) => e.department)]);
    return ['All', ...Array.from(set)];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = employees.filter((emp) => {
      const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || emp.employmentStatus === statusFilter;
      const matchesSearch =
        !q ||
        emp.fullName.toLowerCase().includes(q) ||
        emp.employeeCode.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q);
      return matchesDept && matchesStatus && matchesSearch;
    });

    list.sort((a, b) => {
      const getVal = (item: Employee): string | number => {
        switch (sortKey) {
          case 'fullName':
            return item.fullName.toLowerCase();
          case 'department':
            return item.department.toLowerCase();
          case 'joiningDate':
            return item.joiningDate;
          case 'employmentStatus':
            return item.employmentStatus;
          case 'employeeCode':
          default:
            return item.employeeCode;
        }
      };
      const valA = getVal(a);
      const valB = getVal(b);
      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [deptFilter, employees, searchQuery, sortDirection, sortKey, statusFilter]);

  const columns: TableColumn<Employee>[] = [
    {
      key: 'employeeCode',
      header: 'ID',
      sortValue: (e) => e.employeeCode,
      render: (e) => <span className="font-mono-num text-xs font-semibold text-slate-700">{e.employeeCode}</span>,
    },
    {
      key: 'fullName',
      header: 'Employee',
      sortValue: (e) => e.fullName,
      render: (e) => (
        <div className="flex items-center gap-3 min-w-[200px]">
          <Avatar src={e.profilePhoto} name={e.fullName} size="sm" />
          <div className="min-w-0">
            <p className="font-medium text-slate-900 truncate">{e.fullName}</p>
            <p className="text-xs text-slate-500 truncate">{e.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (e) => <span className="text-xs font-mono-num text-slate-600 whitespace-nowrap">{e.phone}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      sortValue: (e) => e.department,
      render: (e) => <span className="text-sm text-slate-700 whitespace-nowrap">{e.department}</span>,
    },
    {
      key: 'designation',
      header: 'Designation',
      render: (e) => <span className="text-sm text-slate-600 whitespace-nowrap">{e.designation}</span>,
    },
    {
      key: 'joiningDate',
      header: 'Joined',
      sortValue: (e) => e.joiningDate,
      render: (e) => (
        <span className="text-xs font-mono-num text-slate-600 whitespace-nowrap">
          {formatDateDisplay(e.joiningDate)}
        </span>
      ),
    },
    {
      key: 'employmentStatus',
      header: 'Status',
      sortValue: (e) => e.employmentStatus,
      render: (e) => <EmploymentStatusText status={e.employmentStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (e) => (
        <div className="inline-flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setViewingEmployee(e)}
            title="View Details"
            className="p-1.5 text-slate-500 hover:text-[#4F46E5] hover:bg-indigo-50 rounded-md transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => openEditModal(e)}
            title="Edit Employee"
            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingEmployee(e)}
            title="Delete Employee"
            className="p-1.5 text-slate-500 hover:text-[#DC2626] hover:bg-red-50 rounded-md transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AppShell
      title="Employee Directory"
      searchValue={searchQuery}
      searchPlaceholder="Search name, ID, email, role..."
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-5">
        {/* Toolbar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employees..."
              className="md:hidden w-full sm:w-56 px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <select
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>
            <span className="text-xs text-slate-500 tabular-nums">
              Showing {filteredEmployees.length} of {employees.length} employees
            </span>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Add Employee
          </button>
        </div>

        {/* Table */}
        <DataTable
          columns={columns}
          data={filteredEmployees}
          rowKey={(e) => e.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSort={handleSort}
          emptyState={
            <EmptyState
              icon={Users}
              title="No matching employees"
              description="Try clearing your search or department filter, or add a new employee record."
              actionLabel="Add Employee"
              onAction={openAddModal}
            />
          }
        />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingEmployee ? `Edit Employee · ${editingEmployee.employeeCode}` : 'Add New Employee'}
        subtitle={
          editingEmployee
            ? 'Updates sync immediately across attendance, leaves, and user credentials.'
            : 'Creates both the employee profile and login account in LocalStorage.'
        }
        size="xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="employee-form"
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg"
            >
              {editingEmployee ? 'Save Changes' : 'Create Employee'}
            </button>
          </>
        }
      >
        <form id="employee-form" onSubmit={handleSubmitForm} className="space-y-5">
          {formError && (
            <div className="p-3 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-lg">
              {formError}
            </div>
          )}

          {/* Photo upload row */}
          <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-slate-100">
            <Avatar src={formState.profilePhoto} name={formState.fullName || 'New Employee'} size="lg" />
            <div className="space-y-1">
              <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Profile Photo
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
              <p className="text-xs text-slate-500">Optional. Defaults to monogram initials if omitted.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Employee ID</label>
              <input
                type="text"
                readOnly
                value={formState.employeeCodeDisplay}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg font-mono-num text-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={formState.fullName}
                onChange={(e) => setFormState((s) => ({ ...s, fullName: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Email *</label>
              <input
                type="email"
                required
                value={formState.email}
                onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            {!editingEmployee && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Initial Password *</label>
                <input
                  type="password"
                  required
                  value={formState.password}
                  onChange={(e) => setFormState((s) => ({ ...s, password: e.target.value }))}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={formState.phone}
                onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
              <select
                value={formState.gender}
                onChange={(e) => setFormState((s) => ({ ...s, gender: e.target.value as Employee['gender'] }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date of Birth</label>
              <input
                type="date"
                value={formState.dateOfBirth}
                onChange={(e) => setFormState((s) => ({ ...s, dateOfBirth: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Department *</label>
              <select
                value={formState.department}
                onChange={(e) => setFormState((s) => ({ ...s, department: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Designation *</label>
              <input
                type="text"
                required
                value={formState.designation}
                onChange={(e) => setFormState((s) => ({ ...s, designation: e.target.value }))}
                placeholder="e.g. Software Engineer"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Joining Date *</label>
              <input
                type="date"
                required
                value={formState.joiningDate}
                onChange={(e) => setFormState((s) => ({ ...s, joiningDate: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Employment Type</label>
              <select
                value={formState.employmentType}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, employmentType: e.target.value as Employee['employmentType'] }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
                <option value="Intern">Intern</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Employment Status</label>
              <select
                value={formState.employmentStatus}
                onChange={(e) =>
                  setFormState((s) => ({
                    ...s,
                    employmentStatus: e.target.value as Employee['employmentStatus'],
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Annual Salary (USD)</label>
              <input
                type="number"
                min={0}
                value={formState.salary}
                onChange={(e) => setFormState((s) => ({ ...s, salary: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Residential Address *</label>
            <input
              type="text"
              required
              value={formState.address}
              onChange={(e) => setFormState((s) => ({ ...s, address: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-700 mb-3">Emergency Contact</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Contact Name *</label>
                <input
                  type="text"
                  required
                  value={formState.emergencyContactName}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, emergencyContactName: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  value={formState.emergencyContactPhone}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, emergencyContactPhone: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Relationship</label>
                <input
                  type="text"
                  value={formState.emergencyContactRelation}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, emergencyContactRelation: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* View Employee Details Modal */}
      <Modal
        isOpen={Boolean(viewingEmployee)}
        onClose={() => setViewingEmployee(null)}
        title="Employee Profile Details"
        size="lg"
        footer={
          viewingEmployee && (
            <>
              <button
                type="button"
                onClick={() => setViewingEmployee(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const emp = viewingEmployee;
                  setViewingEmployee(null);
                  openEditModal(emp);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg"
              >
                Edit Profile
              </button>
            </>
          )
        }
      >
        {viewingEmployee && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-slate-200">
              <Avatar src={viewingEmployee.profilePhoto} name={viewingEmployee.fullName} size="xl" />
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-bold text-slate-900">{viewingEmployee.fullName}</h3>
                  <EmploymentStatusText status={viewingEmployee.employmentStatus} />
                </div>
                <p className="text-sm text-slate-600 mt-0.5">
                  {viewingEmployee.designation} · {viewingEmployee.department}
                </p>
                <p className="text-xs font-mono-num text-slate-500 mt-1">
                  {viewingEmployee.employeeCode} · {viewingEmployee.employmentType}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium text-slate-900 mt-0.5">{viewingEmployee.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="font-medium text-slate-900 font-mono-num mt-0.5">{viewingEmployee.phone}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Joining Date</p>
                <p className="font-medium text-slate-900 font-mono-num mt-0.5">
                  {formatDateDisplay(viewingEmployee.joiningDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Annual Salary</p>
                <p className="font-medium text-slate-900 font-mono-num mt-0.5">
                  {formatCurrency(viewingEmployee.salary)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Date of Birth / Gender</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {formatDateDisplay(viewingEmployee.dateOfBirth)} · {viewingEmployee.gender}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Paid Leave Balance</p>
                <p className="font-medium text-slate-900 font-mono-num mt-0.5">
                  {viewingEmployee.paidLeaveBalance} days available
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500">Address</p>
                <p className="font-medium text-slate-900 mt-0.5">{viewingEmployee.address}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500">Emergency Contact</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {viewingEmployee.emergencyContactName} ({viewingEmployee.emergencyContactRelation}) ·{' '}
                  <span className="font-mono-num">{viewingEmployee.emergencyContactPhone}</span>
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 grid grid-cols-2 gap-4 text-center">
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Attendance Logs</p>
                <p className="text-lg font-bold text-slate-900 font-mono-num mt-0.5">
                  {attendance.filter((a) => a.employeeId === viewingEmployee.id).length}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs text-slate-500">Leave Requests</p>
                <p className="text-lg font-bold text-slate-900 font-mono-num mt-0.5">
                  {leaveRequests.filter((l) => l.employeeId === viewingEmployee.id).length}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingEmployee)}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={() => {
          if (deletingEmployee) {
            deleteEmployee(deletingEmployee.id);
            showToast(`${deletingEmployee.fullName} and associated records removed.`, 'info');
          }
        }}
        title="Delete Employee"
        message={
          deletingEmployee
            ? `Are you sure you want to delete ${deletingEmployee.fullName} (${deletingEmployee.employeeCode})? Their login account, attendance logs, and leave records will also be safely removed.`
            : ''
        }
        confirmLabel="Delete Employee"
        variant="danger"
      />
    </AppShell>
  );
};
