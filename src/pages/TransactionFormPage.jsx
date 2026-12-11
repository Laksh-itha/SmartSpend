import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  TrendingDown,
  TrendingUp,
  IndianRupee,
  Calendar,
  Store,
  CreditCard,
  FileText,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import CategoryIcon from '../components/CategoryIcon';
import BudgetProgressBar from '../components/BudgetProgressBar';
import { PAYMENT_METHODS } from '../data/seedData';
import { formatINR, formatMonthLabel, getMonthKey } from '../utils/formatters';

export default function TransactionFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const {
    transactions,
    categories,
    budgets,
    selectedMonth,
    getAllowanceForMonth,
    user,
    addTransaction,
    updateTransaction,
  } = useFinance();

  const existingTx = useMemo(
    () => (isEditing ? transactions.find((t) => t.id === id) : null),
    [isEditing, transactions, id]
  );

  const defaultDate = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    if (selectedMonth && selectedMonth !== 'all' && !today.startsWith(selectedMonth)) {
      return `${selectedMonth}-10`;
    }
    return today;
  }, [selectedMonth]);

  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [merchant, setMerchant] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(user?.defaultPaymentMethod || 'UPI');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (existingTx) {
      setType(existingTx.type);
      setTitle(existingTx.title);
      setAmount(String(existingTx.amount));
      setCategoryId(existingTx.categoryId);
      setDate(existingTx.date);
      setMerchant(existingTx.merchant || '');
      setPaymentMethod(existingTx.paymentMethod || 'UPI');
      setNotes(existingTx.notes || '');
    }
  }, [existingTx]);

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  // Ensure valid category selected when toggling Expense <-> Extra Income
  useEffect(() => {
    if (filteredCategories.length === 0) return;
    if (!filteredCategories.some((c) => c.id === categoryId)) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [filteredCategories, categoryId]);

  // Live Balance & Budget Impact Preview for selected month
  const balanceImpact = useMemo(() => {
    if (!date) return null;
    const mKey = getMonthKey(date);
    const allowance = getAllowanceForMonth(mKey);
    const monthTx = transactions.filter(
      (t) => getMonthKey(t.date) === mKey && t.id !== id
    );
    const extraIncome = monthTx
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0);
    const existingExpense = monthTx
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);

    const parsedAmount = Math.max(0, Number(amount) || 0);
    const projectedBalance =
      type === 'income'
        ? allowance + extraIncome + parsedAmount - existingExpense
        : allowance + extraIncome - (existingExpense + parsedAmount);

    return {
      monthKey: mKey,
      allowance,
      projectedBalance,
    };
  }, [date, getAllowanceForMonth, transactions, id, amount, type]);

  const budgetImpact = useMemo(() => {
    if (type !== 'expense' || !categoryId || !date) return null;
    const mKey = getMonthKey(date);
    const limit = budgets[mKey]?.[categoryId] || 0;
    if (!limit) return { monthKey: mKey, hasBudget: false };

    const existingSpent = transactions
      .filter(
        (t) =>
          t.type === 'expense' &&
          t.categoryId === categoryId &&
          getMonthKey(t.date) === mKey &&
          t.id !== id
      )
      .reduce((acc, t) => acc + t.amount, 0);

    const parsedAmount = Math.max(0, Number(amount) || 0);
    return {
      monthKey: mKey,
      hasBudget: true,
      limit,
      projectedSpent: existingSpent + parsedAmount,
    };
  }, [type, categoryId, date, budgets, transactions, amount, id]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const numAmount = Number(amount);
    if (!title.trim()) {
      setError(type === 'expense' ? 'Please enter an expense name.' : 'Please enter an entry title.');
      return;
    }
    if (!numAmount || numAmount <= 0) {
      setError('Please enter a valid amount greater than ₹0.');
      return;
    }
    if (!categoryId) {
      setError('Please select a category.');
      return;
    }
    if (!date) {
      setError('Please choose a date.');
      return;
    }

    const payload = {
      type,
      title: title.trim(),
      amount: numAmount,
      categoryId,
      date,
      merchant: merchant.trim(),
      paymentMethod,
      notes: notes.trim(),
    };

    if (isEditing && existingTx) {
      updateTransaction(existingTx.id, payload);
    } else {
      addTransaction(payload);
    }
    navigate('/transactions');
  };

  if (isEditing && !existingTx) {
    return (
      <div className="card-premium mx-auto max-w-lg rounded-2xl p-8 text-center">
        <h2 className="font-display text-lg font-bold text-slate-900">Expense Entry Not Found</h2>
        <p className="mt-1 text-sm text-slate-500">
          This entry may have been deleted or cleared.
        </p>
        <button
          type="button"
          onClick={() => navigate('/transactions')}
          className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
        >
          Back to Transaction History
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-violet-700"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Card */}
        <form onSubmit={handleSubmit} className="card-premium rounded-2xl p-6 sm:p-8 lg:col-span-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {isEditing
                  ? type === 'expense'
                    ? 'Edit Expense'
                    : 'Edit Extra Income'
                  : type === 'expense'
                  ? 'Add Student Expense'
                  : 'Add Extra Inflow'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Expenses automatically update your available balance, savings, and charts.
              </p>
            </div>

            {/* Type Toggle */}
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  type === 'expense'
                    ? 'bg-white text-rose-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <TrendingDown size={14} /> Expense
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  type === 'income'
                    ? 'bg-white text-emerald-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <TrendingUp size={14} /> Extra Income
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="space-y-5">
            {/* Expense Name & Amount */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  {type === 'expense' ? 'Expense Name *' : 'Income Title *'}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    type === 'expense'
                      ? 'e.g. PG Rent, Mess Food, Metro Pass'
                      : 'e.g. Parent Top-up, Internship Stipend'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Amount (₹) *
                </label>
                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-violet-600"
                  />
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 5000"
                    className="font-display w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pr-4 pl-10 text-lg font-bold text-slate-900 tabular-nums transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Date & Paid To */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Date *
                </label>
                <div className="relative">
                  <Calendar
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm font-medium text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Paid To / Merchant (Optional)
                </label>
                <div className="relative">
                  <Store
                    size={15}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    placeholder={
                      type === 'expense' ? 'e.g. Sri Sai PG, Canteen, BMTC' : 'e.g. Parents, Tech Club'
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Category Selector Grid */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Category *
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {filteredCategories.map((cat) => {
                  const selected = cat.id === categoryId;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryId(cat.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                        selected
                          ? 'border-violet-500 bg-violet-50/80 ring-2 ring-violet-500/20'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <CategoryIcon icon={cat.icon} color={cat.color} size={14} />
                      <span className="truncate text-xs font-semibold text-slate-800">
                        {cat.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <CreditCard size={14} className="text-slate-400" /> Payment Mode
              </label>
              <div className="flex flex-wrap gap-2">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPaymentMethod(pm)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      paymentMethod === pm
                        ? 'border-[#0B132B] bg-[#0B132B] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>

            {/* Description (Optional) */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <FileText size={14} className="text-slate-400" /> Description (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. December PG room rent, college lab printouts, bus pass..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => navigate('/transactions')}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-600/20 transition hover:from-violet-500 hover:to-indigo-500"
              >
                <Save size={16} />
                {isEditing
                  ? 'Update Entry'
                  : type === 'expense'
                  ? 'Save Expense'
                  : 'Save Income'}
              </button>
            </div>
          </div>
        </form>

        {/* Live Summary & Balance / Budget Impact Sidebar */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl bg-[#0B132B] p-6 text-white shadow-lg">
            <p className="text-[11px] font-semibold tracking-wider text-violet-300 uppercase">
              Entry Preview
            </p>
            <p className="font-display mt-3 text-3xl font-extrabold tabular-nums">
              {type === 'income' ? '+' : '-'}
              {formatINR(Number(amount) || 0)}
            </p>
            <p className="mt-1 text-sm font-medium text-slate-200">
              {title.trim() || (type === 'expense' ? 'Untitled Expense' : 'Untitled Income')}
            </p>
            <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Category</span>
                <span className="font-semibold text-white">
                  {filteredCategories.find((c) => c.id === categoryId)?.name || '—'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment Mode</span>
                <span className="font-semibold text-white">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>Date</span>
                <span className="font-semibold text-white">{date || '—'}</span>
              </div>
              {balanceImpact && (
                <div className="flex justify-between border-t border-white/10 pt-2">
                  <span>Projected Balance</span>
                  <span
                    className={`font-bold tabular-nums ${
                      balanceImpact.projectedBalance >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {formatINR(balanceImpact.projectedBalance)}
                  </span>
                </div>
              )}
            </div>
          </div>

          {budgetImpact && (
            <div className="card-premium rounded-2xl p-5">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Category Budget Impact ({formatMonthLabel(budgetImpact.monthKey, true)})
              </h3>
              {budgetImpact.hasBudget ? (
                <div className="mt-3 space-y-3">
                  <p className="text-xs text-slate-500">
                    Projected monthly spending for this category after saving:
                  </p>
                  <BudgetProgressBar
                    spent={budgetImpact.projectedSpent}
                    limit={budgetImpact.limit}
                  />
                </div>
              ) : (
                <p className="mt-2 text-xs text-slate-500">
                  No monthly spending limit is set for this category in{' '}
                  {formatMonthLabel(budgetImpact.monthKey, true)}.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
