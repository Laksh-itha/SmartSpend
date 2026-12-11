import React from 'react';
import { formatINR } from '../utils/formatters';

export default function ChartTooltip({ active, payload, label, valuePrefix = '' }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-700/80 bg-[#0B132B]/95 px-3.5 py-2.5 text-xs text-white shadow-xl backdrop-blur-md">
      {label && <p className="mb-1.5 font-semibold text-slate-300">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-200">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color || entry.fill || '#8B5CF6' }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-white tabular-nums">
              {valuePrefix}
              {formatINR(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
