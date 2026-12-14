import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { COMPANY_LOGO_ASSET } from '../../data/initialData';
import { isValidEmail } from '../../lib/helpers';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { companySettings, showToast } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const routeNotice = (location.state as { unauthorized?: string } | null)?.unauthorized;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsSubmitting(true);
    const result = login(email, password, rememberMe);
    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    showToast(`Signed in as ${result.user.name}`, 'success');
    navigate(result.user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard', {
      replace: true,
    });
  };

  const fillDemo = (role: 'admin' | 'employee') => {
    setError('');
    if (role === 'admin') {
      setEmail('admin@company.com');
      setPassword('Admin@123');
    } else {
      setEmail('employee@company.com');
      setPassword('Employee@123');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left Brand & System Overview Panel */}
      <div className="lg:w-[46%] bg-slate-900 text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3">
            <img
              src={companySettings.companyLogo || COMPANY_LOGO_ASSET}
              alt={companySettings.companyName}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl object-cover bg-white border border-slate-700"
            />
            <span className="font-display text-lg font-bold tracking-tight">
              {companySettings.companyName}
            </span>
          </div>

          <div className="mt-12 lg:mt-20 max-w-md space-y-5">
            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-balance">
              Workforce operations, attendance, and leave management in one portal.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Manage employee directories, live camera-verified daily attendance, paid and unpaid leave approvals, and department reports with role-based access control.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300">
          <div>
            <p className="font-semibold text-white">Admin Portal</p>
            <p className="mt-1 text-slate-400">Directory, attendance audits, leave approvals, CSV reports & settings.</p>
          </div>
          <div>
            <p className="font-semibold text-white">Employee Portal</p>
            <p className="mt-1 text-slate-400">Live camera Check-In/Out, leave requests, balance & personal profile.</p>
          </div>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Sign in to your account</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your company credentials or select a demo account below.
            </p>
          </div>

          {routeNotice && (
            <div className="flex items-start gap-2.5 p-3.5 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{routeNotice}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-3.5 text-sm text-[#DC2626] bg-red-50 border border-red-200 rounded-xl"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]"
                />
                Remember me
              </label>
              <span className="text-xs text-slate-400">LocalStorage Session</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#4F46E5] hover:bg-indigo-700 disabled:opacity-60 rounded-lg transition-colors"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Demo Accounts Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <p className="text-xs font-semibold text-slate-700">Frontend Demo Accounts (Click to Fill)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5]">
                  <ShieldCheck className="w-4 h-4" />
                  Admin Account
                </div>
                <p className="text-xs text-slate-700 font-mono-num truncate">admin@company.com</p>
                <p className="text-[11px] text-slate-500 font-mono-num">Admin@123</p>
              </button>

              <button
                type="button"
                onClick={() => fillDemo('employee')}
                className="text-left p-3 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                  <UserCheck className="w-4 h-4 text-[#16A34A]" />
                  Employee Account
                </div>
                <p className="text-xs text-slate-700 font-mono-num truncate">employee@company.com</p>
                <p className="text-[11px] text-slate-500 font-mono-num">Employee@123</p>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Prototype Notice: All records are stored locally in browser LocalStorage using demo-only credential hashing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
