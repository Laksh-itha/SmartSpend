import React, { useRef, useState } from 'react';
import {
  User,
  Sliders,
  Database,
  Save,
  Download,
  Upload,
  RotateCcw,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { PAYMENT_METHODS } from '../data/seedData';
import { ConfirmDialog } from '../components/Modal';

export default function SettingsPage() {
  const {
    user,
    allowances,
    transactions,
    categories,
    budgets,
    updateUserProfile,
    resetToDemoData,
    startFreshDemo,
    clearAllTransactions,
    importBackupData,
  } = useFinance();

  const fileInputRef = useRef(null);
  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'fresh' | 'clear' | null

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    role: user?.role || '',
    city: user?.city || '',
    college: user?.college || '',
    pgName: user?.pgName || '',
    monthlyAllowance: user?.monthlyAllowance ?? 12000,
    savingsGoal: user?.savingsGoal ?? 2500,
    alertThreshold: user?.alertThreshold || 80,
    defaultPaymentMethod: user?.defaultPaymentMethod || 'UPI',
    compactMode: Boolean(user?.compactMode),
    budgetAlerts: user?.budgetAlerts !== false,
    emailNotifications: user?.emailNotifications !== false,
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateUserProfile({
      ...form,
      monthlyAllowance: Number(form.monthlyAllowance) || 0,
      savingsGoal: Number(form.savingsGoal) || 0,
      alertThreshold: Number(form.alertThreshold) || 80,
    });
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'SmartSpend-Student',
      user,
      allowances,
      categories,
      budgets,
      transactions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartspend-student-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || ''));
        importBackupData(parsed);
      } catch {
        importBackupData(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const initials = (form.name || 'Student')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <form onSubmit={handleSave} className="space-y-6">
        {/* Student Profile Card */}
        <div className="card-premium rounded-2xl p-6">
          <div className="mb-6 flex flex-col items-start gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0B132B] to-violet-700 text-xl font-bold text-white shadow-md">
              {initials}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">{form.name}</h2>
              <p className="text-xs text-slate-500">
                {form.role} • {form.city}
              </p>
              <span className="mt-2 inline-block rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700">
                Currency: Indian Rupee (₹ INR) • PG / Rented Living
              </span>
            </div>
          </div>

          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <User size={16} className="text-violet-600" /> Student Details
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Student Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">College / Course</label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">PG / Rental Name</label>
              <input
                type="text"
                value={form.pgName}
                onChange={(e) => setForm({ ...form, pgName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Allowance, Savings & Display Preferences */}
        <div className="card-premium rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Sliders size={16} className="text-violet-600" /> Allowance, Savings Goal &amp; Preferences
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Monthly Allowance (₹)
              </label>
              <input
                type="number"
                min="0"
                value={form.monthlyAllowance}
                onChange={(e) => setForm({ ...form, monthlyAllowance: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold tabular-nums focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Monthly Savings Goal (₹)
              </label>
              <input
                type="number"
                min="0"
                value={form.savingsGoal}
                onChange={(e) => setForm({ ...form, savingsGoal: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold tabular-nums focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Budget Alert Threshold (%)
              </label>
              <input
                type="number"
                min="50"
                max="100"
                value={form.alertThreshold}
                onChange={(e) => setForm({ ...form, alertThreshold: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold tabular-nums focus:border-violet-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Default Payment Mode
              </label>
              <select
                value={form.defaultPaymentMethod}
                onChange={(e) => setForm({ ...form, defaultPaymentMethod: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:bg-white focus:outline-none"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
            <label className="flex cursor-pointer items-center justify-between text-sm">
              <span className="font-medium text-slate-700">
                Compact Transaction Table Rows
              </span>
              <input
                type="checkbox"
                checked={form.compactMode}
                onChange={(e) => setForm({ ...form, compactMode: e.target.checked })}
                className="h-4 w-4 accent-violet-600"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between text-sm">
              <span className="font-medium text-slate-700">
                Show Budget Threshold Warnings in Header
              </span>
              <input
                type="checkbox"
                checked={form.budgetAlerts}
                onChange={(e) => setForm({ ...form, budgetAlerts: e.target.checked })}
                className="h-4 w-4 accent-violet-600"
              />
            </label>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Save size={16} /> Save Settings
            </button>
          </div>
        </div>
      </form>

      {/* Browser LocalStorage & Demo Reset Controls */}
      <div className="card-premium rounded-2xl p-6">
        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
          <Database size={16} className="text-violet-600" /> Browser Storage &amp; Demo Controls
        </div>
        <p className="mb-5 text-xs text-slate-500">
          All monthly allowance, expense, and budget data is saved automatically in browser{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5">localStorage</code> and remains
          persisted across page refreshes. Currently storing{' '}
          <strong>{transactions.length}</strong> entries and <strong>{categories.length}</strong>{' '}
          categories.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
          >
            <RotateCcw size={14} /> Reset Student Demo Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('fresh')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Sparkles size={14} /> Start Blank Demo (₹0)
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download size={14} /> Export JSON Backup
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Upload size={14} /> Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportJSON}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <Trash2 size={14} /> Clear All Expenses
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmAction === 'reset'}
        onClose={() => setConfirmAction(null)}
        onConfirm={resetToDemoData}
        title="Reset Student Demo Data"
        message="This will restore the default PG student dataset with a ₹12,000 monthly allowance, PG rent, food, groceries, and 6 months of sample expenses."
        confirmLabel="Restore Demo Data"
        danger={false}
      />

      <ConfirmDialog
        isOpen={confirmAction === 'fresh'}
        onClose={() => setConfirmAction(null)}
        onConfirm={startFreshDemo}
        title="Start Blank Demo (₹0)"
        message="This will clear all expenses and reset monthly allowance to ₹0 so you can manually enter ₹12,000 and add expenses during your presentation."
        confirmLabel="Start Blank Demo"
        danger={false}
      />

      <ConfirmDialog
        isOpen={confirmAction === 'clear'}
        onClose={() => setConfirmAction(null)}
        onConfirm={clearAllTransactions}
        title="Clear All Expenses"
        message="Are you sure you want to delete every expense entry? Your monthly allowance, categories, and budgets will remain intact."
        confirmLabel="Clear Everything"
        danger
      />
    </div>
  );
}
