import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendDirection = 'up',
  trendTone,
  accent = 'violet', // violet | emerald | rose | navy
}) {
  const accentStyles = {
    violet: {
      iconBg: 'bg-violet-50 text-violet-600 ring-1 ring-violet-100',
      glow: 'from-violet-500/10 via-transparent to-transparent',
    },
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
      glow: 'from-emerald-500/10 via-transparent to-transparent',
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
      glow: 'from-rose-500/10 via-transparent to-transparent',
    },
    navy: {
      iconBg: 'bg-slate-900 text-white ring-1 ring-slate-800',
      glow: 'from-slate-500/10 via-transparent to-transparent',
    },
  }[accent] || {
    iconBg: 'bg-violet-50 text-violet-600',
    glow: 'from-violet-500/10 via-transparent to-transparent',
  };

  const isPositiveTone = (trendTone ?? trendDirection) === 'up';
  const isUpArrow = trendDirection === 'up';

  return (
    <div className="card-premium card-premium-hover relative overflow-hidden rounded-2xl p-5">
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentStyles.glow}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            {title}
          </p>
          <p className="font-display mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-[1.7rem]">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accentStyles.iconBg}`}>
            <Icon size={20} strokeWidth={2} />
          </div>
        )}
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-2 text-xs">
        {trend ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold whitespace-nowrap ${
              isPositiveTone
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {isUpArrow ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
            {trend}
          </span>
        ) : (
          <span />
        )}
        {subtitle && <span className="truncate text-slate-500">{subtitle}</span>}
      </div>
    </div>
  );
}
