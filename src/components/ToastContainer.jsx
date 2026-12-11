import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useFinance();

  if (toasts.length === 0) return null;

  return (
    <div className="no-print fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2.5 sm:right-6 sm:bottom-6">
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isInfo = toast.type === 'info';
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg backdrop-blur-md transition-all ${
              isError
                ? 'border-rose-200 bg-rose-50/95 text-rose-900'
                : isInfo
                ? 'border-slate-200 bg-slate-900/95 text-white'
                : 'border-emerald-200 bg-white/95 text-slate-900'
            }`}
          >
            {isError ? (
              <AlertCircle size={18} className="shrink-0 text-rose-600" />
            ) : isInfo ? (
              <Info size={18} className="shrink-0 text-violet-400" />
            ) : (
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 opacity-60 transition hover:opacity-100"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
