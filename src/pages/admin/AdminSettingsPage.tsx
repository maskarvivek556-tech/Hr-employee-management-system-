import React, { useState } from 'react';
import { Megaphone, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { AppShell } from '../../components/AppShell';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { COMPANY_LOGO_ASSET } from '../../data/initialData';
import { Announcement } from '../../types/ems';

export const AdminSettingsPage: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    companySettings,
    announcements,
    updateCompanySettings,
    addAnnouncement,
    deleteAnnouncement,
    resetAllDemoData,
    showToast,
  } = useAppData();

  const [form, setForm] = useState(companySettings);
  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState<Announcement['category']>('General');
  const [annContent, setAnnContent] = useState('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, companyLogo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanySettings(form);
    showToast('Company and HR policy settings saved.');
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) {
      showToast('Announcement title and content are required.', 'error');
      return;
    }
    addAnnouncement({
      title: annTitle.trim(),
      category: annCategory,
      content: annContent.trim(),
      author: `${currentUser?.name || 'Admin'} · HR`,
    });
    setAnnTitle('');
    setAnnContent('');
    showToast('Announcement published to Employee Dashboards.');
  };

  const handleResetDemo = () => {
    resetAllDemoData();
    showToast('All demo data reset to initial state.', 'info');
  };

  return (
    <AppShell title="Application Settings">
      <div className="space-y-6 max-w-5xl">
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Company Identity */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Company Information</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Branding and organization details displayed across the portal and printed reports.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pb-4 border-b border-slate-100">
              <img
                src={form.companyLogo || COMPANY_LOGO_ASSET}
                alt={form.companyName}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-white"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, companyLogo: COMPANY_LOGO_ASSET }))}
                  className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Use Default Mark
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={form.companyName}
                  onChange={(e) => setForm((f) => ({ ...f, companyName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Industry</label>
                <input
                  type="text"
                  value={form.industry}
                  onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">HR Contact Email</label>
                <input
                  type="email"
                  value={form.companyEmail}
                  onChange={(e) => setForm((f) => ({ ...f, companyEmail: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone</label>
                <input
                  type="tel"
                  value={form.companyPhone}
                  onChange={(e) => setForm((f) => ({ ...f, companyPhone: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">Headquarters Address</label>
                <input
                  type="text"
                  value={form.companyAddress}
                  onChange={(e) => setForm((f) => ({ ...f, companyAddress: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </div>
          </section>

          {/* Working Hours & Attendance Rules */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Office Hours & Attendance Rules</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Used automatically when evaluating employee Check-In and Check-Out status.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Work Start Time</label>
                <input
                  type="time"
                  value={form.workStartTime}
                  onChange={(e) => setForm((f) => ({ ...f, workStartTime: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Work End Time</label>
                <input
                  type="time"
                  value={form.workEndTime}
                  onChange={(e) => setForm((f) => ({ ...f, workEndTime: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Late Grace (Minutes)</label>
                <input
                  type="number"
                  min={0}
                  max={180}
                  value={form.lateThresholdMinutes}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, lateThresholdMinutes: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Half-Day Threshold (Hours)</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  step="0.5"
                  value={form.halfDayHours}
                  onChange={(e) => setForm((f) => ({ ...f, halfDayHours: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
                />
              </div>
            </div>
          </section>

          {/* Leave Policy Settings */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Leave Settings</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure paid leave defaults and past-date application rules.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Default Paid Leave Allowance (Days / Year)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={form.defaultPaidLeaveAllowance}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, defaultPaidLeaveAllowance: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-num"
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer select-none pt-3">
                <input
                  type="checkbox"
                  checked={form.allowPastDateLeave}
                  onChange={(e) => setForm((f) => ({ ...f, allowPastDateLeave: e.target.checked }))}
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#4F46E5]"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    Allow Past-Date Leave Applications
                  </span>
                  <span className="block text-xs text-slate-500">
                    When disabled, employees can only apply for leave starting today or later.
                  </span>
                </span>
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                Save All Settings
              </button>
            </div>
          </section>
        </form>

        {/* Announcements Management */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Megaphone className="w-5 h-5 text-[#4F46E5]" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">Company Announcements</h2>
              <p className="text-xs text-slate-500">Visible on all employee dashboards.</p>
            </div>
          </div>

          <form onSubmit={handleAddAnnouncement} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title..."
              className="sm:col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <select
              value={annCategory}
              onChange={(e) => setAnnCategory(e.target.value as Announcement['category'])}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="General">General</option>
              <option value="Policy">Policy</option>
              <option value="HR Update">HR Update</option>
              <option value="Event">Event</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Publish
            </button>
            <textarea
              rows={2}
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
              placeholder="Announcement message..."
              className="sm:col-span-4 px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </form>

          <div className="divide-y divide-slate-100">
            {announcements.map((ann) => (
              <div key={ann.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{ann.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {ann.category} · {ann.publishedAt} · {ann.author}
                  </p>
                  <p className="text-sm text-slate-600 mt-1">{ann.content}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    deleteAnnouncement(ann.id);
                    showToast('Announcement removed.', 'info');
                  }}
                  aria-label="Delete announcement"
                  className="p-1.5 text-slate-400 hover:text-[#DC2626] rounded-md"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Demo Data Reset */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Reset Demo Data</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Restore the initial 1 Admin, 10 Employees, sample attendance logs, and leave requests in LocalStorage.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#DC2626] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </button>
        </section>
      </div>

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset All Demo Data"
        message="This will erase any employees, attendance photos, leave requests, and custom settings saved in LocalStorage and restore the original demo dataset."
        confirmLabel="Reset Everything"
        variant="danger"
      />
    </AppShell>
  );
};
