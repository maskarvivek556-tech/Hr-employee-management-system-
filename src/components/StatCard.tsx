import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  tone?: 'indigo' | 'success' | 'warning' | 'danger' | 'slate';
  onClick?: () => void;
}

const TONE_ICON_BG = {
  indigo: 'bg-indigo-50 text-[#4F46E5]',
  success: 'bg-emerald-50 text-[#16A34A]',
  warning: 'bg-amber-50 text-[#D97706]',
  danger: 'bg-red-50 text-[#DC2626]',
  slate: 'bg-slate-100 text-slate-700',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'indigo',
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`ems-stat-card ems-stat-card-${tone} w-full text-left bg-white border border-slate-200 rounded-xl p-5 flex items-start justify-between gap-4 transition-colors ${
        onClick ? 'hover:border-indigo-300 cursor-pointer' : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500 truncate">{label}</p>
        <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums tracking-tight">{value}</p>
        {subtext && <p className="mt-1.5 text-xs text-slate-500 truncate">{subtext}</p>}
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${TONE_ICON_BG[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </Wrapper>
  );
};
