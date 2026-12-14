import React, { useState } from 'react';
import { KeyRound, Sliders } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';

export const EmployeeSettingsPage: React.FC = () => {
  const { changePassword } = useAuth();
  const { employeePrefs, updateEmployeePrefs, showToast } = useAppData();

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [pwdError, setPwdError] = useState('');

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
    if (!res.ok) return setPwdError(res.error);
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
    showToast('Password updated successfully.');
  };

  return (
    <AppShell title="Settings">
      <div className="max-w-3xl space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#4F46E5]" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">Workspace Preferences</h2>
              <p className="text-xs text-slate-500">Saved locally in your browser.</p>
            </div>
          </div>

          <label className="flex items-start gap-3 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={employeePrefs.compactTables}
              onChange={(e) => {
                updateEmployeePrefs({ compactTables: e.target.checked });
                showToast('Table density preference updated.');
              }}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#4F46E5]"
            />
            <span>
              <span className="block text-sm font-medium text-slate-800">Compact Data Tables</span>
              <span className="block text-xs text-slate-500">
                Display tighter row padding in Attendance History and Leave History tables.
              </span>
            </span>
          </label>
        </section>

        <form onSubmit={handleChangePassword} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#4F46E5]" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">Account Security</h2>
              <p className="text-xs text-slate-500">Update your portal sign-in password.</p>
            </div>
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
              <label className="block text-xs font-medium text-slate-600 mb-1">Confirm Password</label>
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
              className="px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
};
