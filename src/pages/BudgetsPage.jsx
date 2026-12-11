import React, { useMemo, useState } from 'react';
import { Plus, Copy, Edit3, Trash2, AlertCircle, AlertTriangle, CheckCircle2, Target } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import CategoryIcon from '../components/CategoryIcon';
import BudgetProgressBar from '../components/BudgetProgressBar';
import { Modal } from '../components/Modal';
import { formatINR, formatMonthLabel, getMonthKey } from '../utils/formatters';

export default function BudgetsPage() {
  const {
    categories,
    categoryMap,
    transactions,
    budgets,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    setCategoryBudget,
    deleteCategoryBudget,
    copyPreviousMonthBudgets,
  } = useFinance();

  const activeMonth = selectedMonth === 'all' ? '2026-12' : selectedMonth;
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'expense'),
    [categories]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [formCatId, setFormCatId] = useState('');
  const [formLimit, setFormLimit] = useState('');

  const monthBudgets = budgets[activeMonth] || {};

  const spentByCategory = useMemo(() => {
    const map = {};
    transactions
      .filter((t) => t.type === 'expense' && getMonthKey(t.date) === activeMonth)
      .forEach((t) => {
        map[t.categoryId] = (map[t.categoryId] || 0) + t.amount;
      });
    return map;
  }, [transactions, activeMonth]);

  const budgetRows = useMemo(() => {
    return Object.entries(monthBudgets)
      .map(([catId, limit]) => {
        const cat = categoryMap[catId];
        const spent = spentByCategory[catId] || 0;
        const remaining = limit - spent;
        const pct = limit > 0 ? (spent / limit) * 100 : 0;
        return { catId, cat, limit, spent, remaining, pct };
      })
      .filter((r) => r.cat)
      .sort((a, b) => b.pct - a.pct);
  }, [monthBudgets, categoryMap, spentByCategory]);

  const totals = useMemo(() => {
    const allocated = budgetRows.reduce((s, r) => s + r.limit, 0);
    const spentOnBudgeted = budgetRows.reduce((s, r) => s + r.spent, 0);
    const totalMonthExpense = Object.values(spentByCategory).reduce((s, v) => s + v, 0);
    const remaining = allocated - totalMonthExpense;
    const pct = allocated > 0 ? Math.round((totalMonthExpense / allocated) * 100) : 0;
    const overCount = budgetRows.filter((r) => r.pct >= 100).length;
    return { allocated, spentOnBudgeted, totalMonthExpense, remaining, pct, overCount };
  }, [budgetRows, spentByCategory]);

  const openSetModal = (catId = '', currentLimit = '') => {
    const defaultCat =
      catId ||
      expenseCategories.find((c) => !monthBudgets[c.id])?.id ||
      expenseCategories[0]?.id ||
      '';
    setFormCatId(defaultCat);
    setFormLimit(currentLimit ? String(currentLimit) : '');
    setModalOpen(true);
  };

  const handleSaveBudget = (e) => {
    e.preventDefault();
    if (!formCatId || Number(formLimit) <= 0) return;
    setCategoryBudget(activeMonth, formCatId, Number(formLimit));
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Summary Header Banner */}
      <div className="card-premium rounded-2xl p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">
                {formatMonthLabel(activeMonth)}
              </span>
              {totals.overCount > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                  <AlertCircle size={13} /> {totals.overCount} over budget
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={13} /> All limits on track
                </span>
              )}
            </div>
            <h2 className="font-display mt-2 text-2xl font-bold text-slate-900 tabular-nums">
              {formatINR(totals.totalMonthExpense)}{' '}
              <span className="text-base font-medium text-slate-400">
                / {formatINR(totals.allocated)} budgeted
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={activeMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-violet-500 focus:outline-none"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => copyPreviousMonthBudgets(activeMonth)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Copy size={14} /> Copy Prev Month
            </button>

            <button
              type="button"
              onClick={() => openSetModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Plus size={15} /> Set Budget
            </button>
          </div>
        </div>

        <div className="mt-5">
          <BudgetProgressBar spent={totals.totalMonthExpense} limit={totals.allocated} />
        </div>
      </div>

      {/* Warning banner when spending exceeds any category's budget */}
      {totals.overCount > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4">
          <AlertTriangle size={20} className="mt-0.5 shrink-0 text-rose-600" />
          <div className="text-xs sm:text-sm">
            <p className="font-bold text-rose-900">
              Budget Warning: Spending Exceeded in {totals.overCount}{' '}
              {totals.overCount === 1 ? 'Category' : 'Categories'}
            </p>
            <p className="mt-0.5 text-rose-700">
              {budgetRows
                .filter((r) => r.pct >= 100)
                .map(
                  (r) =>
                    `${r.cat.name}: spent ${formatINR(r.spent)} against ${formatINR(r.limit)} limit (${formatINR(
                      Math.abs(r.remaining)
                    )} over)`
                )
                .join(' • ')}
            </p>
          </div>
        </div>
      )}

      {/* Category Budget Cards */}
      {budgetRows.length === 0 ? (
        <div className="card-premium flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
          <Target size={32} className="mb-3 text-violet-500" />
          <h3 className="font-display text-lg font-bold text-slate-900">
            No Budgets Set for {formatMonthLabel(activeMonth)}
          </h3>
          <p className="mt-1 max-w-md text-xs text-slate-500">
            Create category limits to monitor your monthly spending or copy last month&apos;s targets.
          </p>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={() => copyPreviousMonthBudgets(activeMonth)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Copy Previous Month
            </button>
            <button
              type="button"
              onClick={() => openSetModal()}
              className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
            >
              + Create First Budget
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {budgetRows.map(({ catId, cat, limit, spent, remaining, pct }) => (
            <div
              key={catId}
              className={`card-premium card-premium-hover rounded-2xl p-5 ${
                pct >= 100 ? 'border-rose-300 ring-1 ring-rose-200' : ''
              }`}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CategoryIcon icon={cat.icon} color={cat.color} size={18} />
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-900">{cat.name}</h3>
                    <p
                      className={`text-xs font-semibold tabular-nums ${
                        remaining < 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {remaining >= 0
                        ? `Remaining: ${formatINR(remaining)}`
                        : `Exceeded by ${formatINR(Math.abs(remaining))}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openSetModal(catId, limit)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                    title="Edit limit"
                  >
                    <Edit3 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategoryBudget(activeMonth, catId)}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    title="Remove budget"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <BudgetProgressBar spent={spent} limit={limit} />

              {pct >= 100 && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  <AlertTriangle size={14} className="shrink-0" />
                  Spending exceeded your {formatINR(limit)} monthly limit.
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Set / Edit Budget Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Configure Category Budget"
        subtitle={`Target spending limit for ${formatMonthLabel(activeMonth)}`}
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Expense Category
            </label>
            <select
              value={formCatId}
              onChange={(e) => setFormCatId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
            >
              {expenseCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monthly Limit (₹ INR)
            </label>
            <input
              type="number"
              min="100"
              step="100"
              required
              value={formLimit}
              onChange={(e) => setFormLimit(e.target.value)}
              placeholder="e.g. 8000"
              className="font-display w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base font-bold text-slate-900 tabular-nums focus:border-violet-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-700"
            >
              Save Budget Limit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
