import React, { useEffect, useMemo, useState } from 'react';
import { KeyRound, Save, Upload } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { Avatar } from '../../components/Avatar';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { calculateProfileCompletion, formatDateDisplay, isValidPhone } from '../../lib/helpers';
import { Employee } from '../../types/ems';

export const EmployeeProfilePage: React.FC = () => {
  const { currentUser, changePassword } = useAuth();
  const { employees, updateEmployee, showToast } = useAppData();

  const employee = useMemo(
    () => employees.find((e) => e.id === currentUser?.employeeId || e.email === currentUser?.email),
    [currentUser?.email, currentUser?.employeeId, employees]
  );

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<Employee['gender']>('Male');
  const [address, setAddress] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [emergencyRelation, setEmergencyRelation] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState('');

  useEffect(() => {
    if (!employee) return;
    setFullName(employee.fullName);
    setPhone(employee.phone);
    setDateOfBirth(employee.dateOfBirth);
    setGender(employee.gender);
    setAddress(employee.address);
    setProfilePhoto(employee.profilePhoto);
    setEmergencyName(employee.emergencyContactName);
    setEmergencyPhone(employee.emergencyContactPhone);
    setEmergencyRelation(employee.emergencyContactRelation);
  }, [employee]);

  if (!employee) return null;

  const completion = calculateProfileCompletion({
    ...employee,
    fullName,
    phone,
    dateOfBirth,
    gender,
    address,
    profilePhoto,
    emergencyContactName: emergencyName,
    emergencyContactPhone: emergencyPhone,
    emergencyContactRelation: emergencyRelation,
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setProfilePhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');

    if (!fullName.trim()) return setProfileError('Full Name is required.');
    if (!isValidPhone(phone)) return setProfileError('Please enter a valid phone number.');
    if (!address.trim()) return setProfileError('Address is required.');
    if (!emergencyName.trim() || !isValidPhone(emergencyPhone)) {
      return setProfileError('Please enter a valid Emergency Contact name and phone.');
    }

    const res = updateEmployee(employee.id, {
      fullName: fullName.trim(),
      phone: phone.trim(),
      dateOfBirth,
      gender,
      address: address.trim(),
      profilePhoto,
      emergencyContactName: emergencyName.trim(),
      emergencyContactPhone: emergencyPhone.trim(),
      emergencyContactRelation: emergencyRelation.trim(),
    });

    if (!res.ok) {
      setProfileError(res.error);
      return;
    }

    showToast('Profile changes saved and synchronized across the system.');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    if (!currentPwd || !newPwd || !confirmPwd) {
      return setPwdError('Please complete all password fields.');
    }
    if (newPwd !== confirmPwd) {
      return setPwdError('New password and confirmation do not match.');
    }
    const res = changePassword(currentPwd, newPwd);
    if (!res.ok) {
      return setPwdError(res.error);
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    showToast('Password updated successfully.');
  };

  return (
    <AppShell title="My Profile">
      <div className="max-w-4xl space-y-6">
        {/* Completion Indicator */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar src={profilePhoto} name={fullName || employee.fullName} size="xl" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">{fullName || employee.fullName}</h2>
              <p className="text-sm text-slate-600">
                {employee.designation} · {employee.department}
              </p>
              <p className="text-xs font-mono-num text-slate-500 mt-0.5">
                {employee.employeeCode} · Joined {formatDateDisplay(employee.joiningDate)}
              </p>
            </div>
          </div>

          <div className="sm:w-56 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-600">Profile Completion</span>
              <span className="font-bold text-[#4F46E5] font-mono-num">{completion}%</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                style={{ width: `${completion}%` }}
                className="h-full bg-[#4F46E5] rounded-full transition-all"
              />
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Personal Information</h3>
              <p className="text-xs text-slate-500">Company-assigned fields are read-only.</p>
            </div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Change Photo
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          {profileError && (
            <div className="p-3 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-lg">
              {profileError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Email (Read-Only)</label>
              <input
                type="email"
                readOnly
                value={employee.email}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as Employee['gender'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Department (Read-Only)</label>
              <input
                type="text"
                readOnly
                value={employee.department}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Designation (Read-Only)</label>
              <input
                type="text"
                readOnly
                value={employee.designation}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Joining Date (Read-Only)</label>
              <input
                type="text"
                readOnly
                value={formatDateDisplay(employee.joiningDate)}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-mono-num"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h4 className="text-xs font-semibold text-slate-700 mb-3">Emergency Contact</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Contact Name *</label>
                <input
                  type="text"
                  required
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Contact Phone *</label>
                <input
                  type="tel"
                  required
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Relationship</label>
                <input
                  type="text"
                  value={emergencyRelation}
                  onChange={(e) => setEmergencyRelation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Profile Changes
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form onSubmit={handleChangePassword} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#4F46E5]" />
            <h3 className="text-base font-semibold text-slate-900">Change Password</h3>
          </div>

          {pwdError && (
            <div className="p-3 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-lg">
              {pwdError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Current Password</label>
              <input
                type="password"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">New Password</label>
              <input
                type="password"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
