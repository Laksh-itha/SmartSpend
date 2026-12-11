import React from 'react';
import { formatINR } from '../utils/formatters';

export default function BudgetProgressBar({ spent, limit, compact = false }) {
  const safeLimit = Number(limit) || 0;
  const safeSpent = Number(spent) || 0;
  const rawPct = safeLimit > 0 ? (safeSpent / safeLimit) * 100 : 0;
  const clampedPct = Math.min(100, Math.max(0, rawPct));
  const roundedPct = Math.round(rawPct);

  let barColor = 'bg-emerald-500';
  let statusBadge = 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70';
  let statusText = 'On Track';

  if (rawPct >= 100) {
    barColor = 'bg-rose-500';
    statusBadge = 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70';
    statusText = 'Over Budget';
  } else if (rawPct >= 75) {
    barColor = 'bg-amber-500';
    statusBadge = 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70';
    statusText = 'Near Limit';
  }

  return (
    <div className="w-full">
      {!compact && (
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 tabular-nums">
            <strong className="font-semibold text-slate-900">{formatINR(safeSpent)}</strong> of{' '}
            {formatINR(safeLimit)}
          </span>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusBadge}`}>
              {statusText}
            </span>
            <span className="font-semibold text-slate-700 tabular-nums">{roundedPct}%</span>
          </div>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${clampedPct}%` }}
        />
      </div>
      {compact && (
        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
          <span>{formatINR(safeSpent)} spent</span>
          <span className="font-semibold text-slate-700">{roundedPct}%</span>
        </div>
      )}
    </div>
  );
}
