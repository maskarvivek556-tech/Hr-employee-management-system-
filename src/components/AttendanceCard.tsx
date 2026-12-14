import React, { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Clock, Lock, LogIn, LogOut, Save } from 'lucide-react';
import { AttendanceRecord, CompanySettings } from '../types/ems';
import { formatDateDisplay, formatHours, formatTimeDisplay, getTodayDateStr } from '../lib/helpers';
import { AttendanceStatusBadge } from './LeaveStatusBadge';

interface AttendanceCardProps {
  todayRecord?: AttendanceRecord;
  settings: CompanySettings;
  onStartCheckIn: () => void;
  onStartCheckOut: () => void;
  onSaveShiftNote?: (note: string) => void;
}

export const AttendanceCard: React.FC<AttendanceCardProps> = ({
  todayRecord,
  settings,
  onStartCheckIn,
  onStartCheckOut,
  onSaveShiftNote,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [noteInput, setNoteInput] = useState(todayRecord?.note || '');
  const [previewPhoto, setPreviewPhoto] = useState<{ label: string; src: string } | null>(null);

  useEffect(() => {
    setNoteInput(todayRecord?.note || '');
  }, [todayRecord?.note]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const isOnLeave = todayRecord?.status === 'On Leave';
  const hasCheckedIn = Boolean(todayRecord?.checkInTime);
  const hasCheckedOut = Boolean(todayRecord?.checkOutTime);

  const liveElapsedHours =
    hasCheckedIn && !hasCheckedOut && todayRecord?.checkInTime
      ? Math.max(0, (now.getTime() - new Date(todayRecord.checkInTime).getTime()) / (1000 * 60 * 60))
      : todayRecord?.totalHours || 0;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>{formatDateDisplay(getTodayDateStr())}</span>
            <span aria-hidden="true">·</span>
            <span>
              Shift {settings.workStartTime} – {settings.workEndTime}
            </span>
          </div>
          <div className="flex items-baseline gap-4">
            <p className="text-3xl font-bold text-slate-900 font-mono-num tracking-tight">
              {now.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              })}
            </p>
            {todayRecord && <AttendanceStatusBadge status={todayRecord.status} />}
          </div>
          <p className="text-sm text-slate-600">
            {isOnLeave
              ? 'You are on approved leave today.'
              : hasCheckedOut
              ? 'Daily attendance completed and locked.'
              : hasCheckedIn
              ? 'Shift in progress. Capture a live photo when checking out.'
              : 'Ready to start your shift. Live camera verification is required on Check In.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isOnLeave && !hasCheckedIn && (
            <button
              type="button"
              onClick={onStartCheckIn}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#4F46E5] hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <LogIn className="w-4 h-4" />
              Check In with Camera
            </button>
          )}

          {!isOnLeave && hasCheckedIn && !hasCheckedOut && (
            <button
              type="button"
              onClick={onStartCheckOut}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#DC2626] hover:bg-red-700 rounded-lg transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              Check Out with Camera
            </button>
          )}

          {hasCheckedOut && (
            <div className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#16A34A] bg-emerald-50 border border-emerald-200 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              Shift Locked ({formatHours(todayRecord?.totalHours || 0)})
            </div>
          )}
        </div>
      </div>

      {/* Metrics & Captured Photo Verification Strip */}
      <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <p className="text-xs text-slate-500">Check In Time</p>
          <p className="mt-1 text-base font-semibold text-slate-900 font-mono-num">
            {formatTimeDisplay(todayRecord?.checkInTime)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Check Out Time</p>
          <p className="mt-1 text-base font-semibold text-slate-900 font-mono-num">
            {formatTimeDisplay(todayRecord?.checkOutTime)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Working Hours</p>
          <p className="mt-1 text-base font-semibold text-slate-900 font-mono-num flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-slate-400" />
            {formatHours(liveElapsedHours)}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Camera Verification</p>
          <div className="mt-1.5 flex items-center gap-2">
            {todayRecord?.checkInPhoto ? (
              <button
                type="button"
                onClick={() =>
                  setPreviewPhoto({ label: 'Check-In Photo', src: todayRecord.checkInPhoto! })
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] hover:underline"
              >
                <img
                  src={todayRecord.checkInPhoto}
                  alt="Check-in verification"
                  className="w-7 h-7 rounded object-cover border border-slate-200"
                />
                In Photo
              </button>
            ) : (
              <span className="text-xs text-slate-400 inline-flex items-center gap-1">
                <Camera className="w-3.5 h-3.5" /> Not captured
              </span>
            )}
            {todayRecord?.checkOutPhoto && (
              <button
                type="button"
                onClick={() =>
                  setPreviewPhoto({ label: 'Check-Out Photo', src: todayRecord.checkOutPhoto! })
                }
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F46E5] hover:underline ml-2"
              >
                <img
                  src={todayRecord.checkOutPhoto}
                  alt="Check-out verification"
                  className="w-7 h-7 rounded object-cover border border-slate-200"
                />
                Out Photo
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Shift note editable only while checked in and before checkout */}
      {hasCheckedIn && !isOnLeave && onSaveShiftNote && (
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex-1">
            <label htmlFor="today-shift-note" className="block text-xs font-medium text-slate-600 mb-1">
              Shift Note {hasCheckedOut && <span className="text-slate-400">(Locked after checkout)</span>}
            </label>
            <input
              id="today-shift-note"
              type="text"
              value={noteInput}
              disabled={hasCheckedOut}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Add an optional note for today's shift..."
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800 disabled:opacity-60"
            />
          </div>
          {!hasCheckedOut ? (
            <button
              type="button"
              onClick={() => onSaveShiftNote(noteInput)}
              className="sm:mt-5 inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              Save Note
            </button>
          ) : (
            <span className="sm:mt-5 inline-flex items-center gap-1 text-xs text-slate-400 whitespace-nowrap">
              <Lock className="w-3.5 h-3.5" /> Locked
            </span>
          )}
        </div>
      )}

      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="bg-white rounded-xl border border-slate-200 max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">{previewPhoto.label}</p>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <img src={previewPhoto.src} alt={previewPhoto.label} className="w-full object-cover" />
          </div>
        </div>
      )}
    </div>
  );
};
