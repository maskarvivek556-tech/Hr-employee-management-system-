import React, { useState } from 'react';

interface WeeklyDayPoint {
  label: string;
  date: string;
  present: number;
  late: number;
  absent: number;
  leave: number;
}

export const WeeklyAttendanceChart: React.FC<{ data: WeeklyDayPoint[] }> = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(
    1,
    ...data.map((d) => d.present + d.late + d.leave + d.absent)
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#4F46E5]" /> Present
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#F59E0B]" /> Late
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" /> On Leave
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-200" /> Absent
          </span>
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <span className="font-mono-num text-slate-700 font-medium">
            {data[hoveredIdx].date}: {data[hoveredIdx].present} Present, {data[hoveredIdx].late} Late,{' '}
            {data[hoveredIdx].leave} Leave
          </span>
        )}
      </div>

      <div className="h-52 flex items-end justify-between gap-2 sm:gap-4 pt-4">
        {data.map((day, idx) => {
          const presentH = (day.present / maxVal) * 100;
          const lateH = (day.late / maxVal) * 100;
          const leaveH = (day.leave / maxVal) * 100;
          const absentH = (day.absent / maxVal) * 100;
          return (
            <div
              key={day.date}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-default"
            >
              <div className="w-full max-w-[38px] h-40 bg-slate-50 rounded-md overflow-hidden flex flex-col-reverse border border-slate-100 group-hover:border-slate-300 transition-colors">
                {presentH > 0 && (
                  <div
                    style={{ height: `${presentH}%` }}
                    className="w-full bg-[#4F46E5] transition-all"
                  />
                )}
                {lateH > 0 && (
                  <div
                    style={{ height: `${lateH}%` }}
                    className="w-full bg-[#F59E0B] transition-all"
                  />
                )}
                {leaveH > 0 && (
                  <div
                    style={{ height: `${leaveH}%` }}
                    className="w-full bg-sky-500 transition-all"
                  />
                )}
                {absentH > 0 && (
                  <div
                    style={{ height: `${absentH}%` }}
                    className="w-full bg-slate-200 transition-all"
                  />
                )}
              </div>
              <span className="text-xs font-medium text-slate-600">{day.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface MonthlyPoint {
  label: string;
  attendanceRate: number;
  presentCount: number;
}

export const MonthlyAttendanceChart: React.FC<{ data: MonthlyPoint[] }> = ({ data }) => {
  const width = 460;
  const height = 180;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = data.map((d, i) => {
    const x = padX + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2);
    const y = padY + innerH - (Math.min(100, Math.max(0, d.attendanceRate)) / 100) * innerH;
    return { ...d, x, y };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    points.length > 0
      ? `M ${points[0].x},${padY + innerH} L ${points.map((p) => `${p.x},${p.y}`).join(' L ')} L ${
          points[points.length - 1].x
        },${padY + innerH} Z`
      : '';

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padY + innerH - (tick / 100) * innerH;
          return (
            <g key={tick}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={padX - 8} y={y + 4} textAnchor="end" className="fill-slate-400 text-[10px] font-mono-num">
                {tick}%
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="#4F46E5" fillOpacity="0.08" />}
        {polylinePoints && (
          <polyline
            fill="none"
            stroke="#4F46E5"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {points.map((pt) => (
          <g key={pt.label}>
            <circle cx={pt.x} cy={pt.y} r="4.5" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="2.5" />
            <text
              x={pt.x}
              y={pt.y - 10}
              textAnchor="middle"
              className="fill-slate-800 text-[11px] font-semibold font-mono-num"
            >
              {pt.attendanceRate}%
            </text>
            <text
              x={pt.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-slate-500 text-[11px]"
            >
              {pt.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const DepartmentDistributionChart: React.FC<{
  items: { department: string; count: number; percentage: number }[];
}> = ({ items }) => {
  return (
    <div className="space-y-3.5">
      {items.map((item) => (
        <div key={item.department} className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700 truncate">{item.department}</span>
            <span className="text-xs font-mono-num text-slate-500 whitespace-nowrap">
              {item.count} ({item.percentage}%)
            </span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              style={{ width: `${item.percentage}%` }}
              className="h-full bg-[#4F46E5] rounded-full transition-all"
            />
          </div>
        </div>
      ))}
    </div>
  );
};
