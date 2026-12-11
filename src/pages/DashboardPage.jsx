import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingDown,
  PiggyBank,
  IndianRupee,
  ArrowRight,
  Plus,
  Edit3,
  Trash2,
  BarChart2,
  SlidersHorizontal,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Target,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import StatCard from '../components/StatCard';
import CategoryIcon from '../components/CategoryIcon';
import BudgetProgressBar from '../components/BudgetProgressBar';
import ChartTooltip from '../components/ChartTooltip';
import { ConfirmDialog, Modal } from '../components/Modal';
import { STUDENT_BREAKDOWN_IDS } from '../data/seedData';
import {
  formatDate,
  formatINR,
  formatMonthLabel,
  getMonthKey,
  getPreviousMonthKey,
} from '../utils/formatters';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [cashflowView, setCashflowView] = useState('area');
  const [allowanceModalOpen, setAllowanceModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const {
    user,
    transactions,
    categories,
    categoryMap,
    selectedMonth,
    availableMonths,
    getAllowanceForMonth,
    activeMonthStats,
    updateMonthlyAllowance,
    updateSavingsGoal,
    deleteTransaction,
    resetToDemoData,
    startFreshDemo,
  } = useFinance();

  const effectiveMonth = selectedMonth === 'all' ? '2026-12' : selectedMonth;
  const prevMonth = getPreviousMonthKey(effectiveMonth);

  const [allowanceInput, setAllowanceInput] = useState('');
  const [goalInput, setGoalInput] = useState('');

  const openAllowanceModal = () => {
    setAllowanceInput(String(getAllowanceForMonth(effectiveMonth)));
    setGoalInput(String(user?.savingsGoal ?? 2500));
    setAllowanceModalOpen(true);
  };

  const handleSaveAllowanceAndGoal = (e) => {
    e.preventDefault();
    updateMonthlyAllowance(effectiveMonth, Number(allowanceInput) || 0);
    if (goalInput !== '') {
      updateSavingsGoal(Number(goalInput) || 0);
    }
    setAllowanceModalOpen(false);
  };

  // Previous month comparison for trend badges
  const prevMonthExpense = useMemo(() => {
    return transactions
      .filter((t) => getMonthKey(t.date) === prevMonth && t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0);
  }, [transactions, prevMonth]);

  const calcDeltaPct = (curr, prev) => {
    if (!prev) return null;
    const pct = ((curr - prev) / prev) * 100;
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`;
  };

  // 6-Month Expense Overview (Monthly Allowance vs Expenses)
  const monthlySeries = useMemo(() => {
    const monthKeys = availableMonths
      .filter((m) => m !== 'all')
      .sort()
      .slice(-6);

    return monthKeys.map((m) => {
      const monthTx = transactions.filter((tx) => getMonthKey(tx.date) === m);
      const extraIn = monthTx
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + t.amount, 0);
      const exp = monthTx
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0);
      return {
        monthKey: m,
        label: formatMonthLabel(m, true),
        Allowance: getAllowanceForMonth(m) + extraIn,
        Expenses: exp,
      };
    });
  }, [availableMonths, transactions, getAllowanceForMonth]);

  // Category-wise expense chart data for active month/filter
  const categoryBreakdown = useMemo(() => {
    const totals = {};
    activeMonthStats.transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        totals[t.categoryId] = (totals[t.categoryId] || 0) + t.amount;
      });
    return Object.entries(totals)
      .map(([catId, value]) => {
        const cat = categoryMap[catId];
        return {
          id: catId,
          name: cat?.name || 'Other Expenses',
          color: cat?.color || '#64748B',
          value,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [activeMonthStats.transactions, categoryMap]);

  // 8 Core Student Expense Breakdown items
  const studentBreakdownItems = useMemo(() => {
    const expenseCategories = categories.filter((c) => c.type === 'expense');
    const orderedIds = [
      ...STUDENT_BREAKDOWN_IDS,
      ...expenseCategories
        .map((c) => c.id)
        .filter((id) => !STUDENT_BREAKDOWN_IDS.includes(id)),
    ];

    return orderedIds
      .map((id) => categoryMap[id])
      .filter(Boolean)
      .slice(0, 8)
      .map((cat) => {
        const spent = activeMonthStats.spentByCategory[cat.id] || 0;
        const budget = activeMonthStats.monthBudgets[cat.id] || 0;
        const sharePct =
          activeMonthStats.expense > 0
            ? Math.round((spent / activeMonthStats.expense) * 100)
            : 0;
        const overBudget = budget > 0 && spent > budget;
        return { cat, spent, budget, sharePct, overBudget };
      });
  }, [categories, categoryMap, activeMonthStats]);

  // Daily spending overview for selected month
  const dailySpendingData = useMemo(() => {
    const dayMap = {};
    activeMonthStats.transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const day = t.date.slice(8, 10);
        dayMap[day] = (dayMap[day] || 0) + t.amount;
      });
    return Object.entries(dayMap)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([day, amount]) => ({
        day: `Day ${day}`,
        Spending: amount,
      }));
  }, [activeMonthStats.transactions]);

  // Top budgeted categories to monitor
  const topBudgets = useMemo(() => {
    return Object.entries(activeMonthStats.monthBudgets)
      .map(([catId, limit]) => {
        const spent = activeMonthStats.spentByCategory[catId] || 0;
        const cat = categoryMap[catId];
        const pct = limit > 0 ? (spent / limit) * 100 : 0;
        return { catId, cat, limit, spent, pct };
      })
      .filter((b) => b.cat)
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4);
  }, [activeMonthStats.monthBudgets, activeMonthStats.spentByCategory, categoryMap]);

  // Recent 6 transactions (sorted newest first)
  const recentTransactions = useMemo(() => {
    return [...activeMonthStats.transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);
  }, [activeMonthStats.transactions]);

  const expenseDelta = calcDeltaPct(activeMonthStats.expense, prevMonthExpense);
  const exceededAlerts = activeMonthStats.alerts.filter((a) => a.severity === 'danger');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B132B] via-[#131F44] to-[#2E1A6B] p-6 text-white shadow-lg">
        <div className="pointer-events-none absolute -top-20 -right-12 h-64 w-64 rounded-full bg-violet-500/25 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-semibold tracking-wider text-violet-300 uppercase">
              {formatMonthLabel(selectedMonth)} • {user?.pgName || 'Student PG Living'}
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
              Welcome, {user?.name?.split(' ')[0] || 'Aarav'}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Available balance for {formatMonthLabel(selectedMonth)} is{' '}
              <span
                className={`font-semibold tabular-nums ${
                  activeMonthStats.availableBalance >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {formatINR(activeMonthStats.availableBalance)}
              </span>{' '}
              from your {formatINR(activeMonthStats.monthlyAllowance)} monthly allowance.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={openAllowanceModal}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              <SlidersHorizontal size={15} />
              Update Allowance
            </button>
            <button
              type="button"
              onClick={() => navigate('/transactions/new')}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500"
            >
              <Plus size={16} />
              Add Expense
            </button>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/15 hover:text-white"
              title="Reset or start fresh demo"
            >
              <RotateCcw size={14} />
              Reset Demo
            </button>
          </div>
        </div>
      </div>

      {/* Over-budget warning banner when any category exceeds its budget */}
      {exceededAlerts.length > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle size={19} className="mt-0.5 shrink-0 text-rose-600" />
            <div className="text-xs sm:text-sm">
              <p className="font-bold text-rose-900">
                Budget Limit Exceeded in {exceededAlerts.length}{' '}
                {exceededAlerts.length === 1 ? 'Category' : 'Categories'}
              </p>
              <p className="text-rose-700">
                {exceededAlerts
                  .map(
                    (a) =>
                      `${a.categoryName} (${formatINR(a.spent)} / ${formatINR(a.limit)})`
                  )
                  .join(' • ')}
              </p>
            </div>
          </div>
          <Link
            to="/budgets"
            className="shrink-0 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
          >
            Review Budgets
          </Link>
        </div>
      )}

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Monthly Allowance"
          value={formatINR(activeMonthStats.monthlyAllowance)}
          subtitle={
            activeMonthStats.extraIncome > 0
              ? `+${formatINR(activeMonthStats.extraIncome)} extra inflow`
              : 'Click Update Allowance to edit'
          }
          icon={IndianRupee}
          trend={
            activeMonthStats.monthlyAllowance > 0
              ? `${Math.min(
                  999,
                  Math.round(
                    (activeMonthStats.expense / activeMonthStats.monthlyAllowance) * 100
                  )
                )}% spent`
              : 'Set allowance'
          }
          trendDirection={
            activeMonthStats.expense <= activeMonthStats.monthlyAllowance ? 'up' : 'down'
          }
          accent="violet"
        />
        <StatCard
          title="Total Expenses"
          value={formatINR(activeMonthStats.expense)}
          subtitle={
            selectedMonth === 'all'
              ? 'All recorded expenses'
              : `vs ${formatMonthLabel(prevMonth, true)}`
          }
          icon={TrendingDown}
          trend={selectedMonth !== 'all' && expenseDelta ? expenseDelta : `${activeMonthStats.transactions.filter((t) => t.type === 'expense').length} entries`}
          trendDirection={expenseDelta && expenseDelta.startsWith('-') ? 'down' : 'up'}
          trendTone={!expenseDelta || expenseDelta.startsWith('-') ? 'up' : 'down'}
          accent="rose"
        />
        <StatCard
          title="Available Balance"
          value={formatINR(activeMonthStats.availableBalance)}
          subtitle="Allowance minus expenses"
          icon={Wallet}
          trend={activeMonthStats.availableBalance >= 0 ? 'In Balance' : 'Overspent'}
          trendDirection={activeMonthStats.availableBalance >= 0 ? 'up' : 'down'}
          accent="navy"
        />
        <StatCard
          title="Savings"
          value={formatINR(activeMonthStats.monthlySavings)}
          subtitle={`Goal: ${formatINR(activeMonthStats.savingsGoal)}`}
          icon={PiggyBank}
          trend={
            activeMonthStats.savingsGoal > 0
              ? `${activeMonthStats.savingsGoalPct}% of goal`
              : 'No goal'
          }
          trendDirection={
            activeMonthStats.monthlySavings >= activeMonthStats.savingsGoal ||
            activeMonthStats.savingsGoalPct >= 50
              ? 'up'
              : 'down'
          }
          accent="emerald"
        />
      </div>

      {/* Charts Row 1: Monthly Expense Overview + Category-Wise Expense Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Monthly Expense Overview */}
        <div className="card-premium rounded-2xl p-6 lg:col-span-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Monthly Expense Overview
              </h3>
              <p className="text-xs text-slate-500">
                6-month Allowance vs Expenses comparison in INR (₹)
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCashflowView('area')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  cashflowView === 'area'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Area
              </button>
              <button
                type="button"
                onClick={() => setCashflowView('bar')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  cashflowView === 'bar'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Bar
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {cashflowView === 'area' ? (
                <AreaChart data={monthlySeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="allowanceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={(v) => formatINR(v, { compact: true })}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="Allowance"
                    stroke="#059669"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#allowanceGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Expenses"
                    stroke="#7C3AED"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              ) : (
                <BarChart data={monthlySeries} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={(v) => formatINR(v, { compact: true })}
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="Allowance" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={28} />
                  <Bar dataKey="Expenses" fill="#7C3AED" radius={[6, 6, 0, 0]} maxBarSize={28} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category-Wise Expense Chart */}
        <div className="card-premium rounded-2xl p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Category-Wise Expense Chart
              </h3>
              <p className="text-xs text-slate-500">
                Distribution across categories ({formatMonthLabel(selectedMonth, true)})
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-violet-600 hover:text-violet-700"
            >
              Analytics →
            </Link>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No expenses recorded for this period yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="relative h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryBreakdown.map((entry) => (
                        <Cell key={entry.id} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                    Spent
                  </span>
                  <span className="font-display text-sm font-bold text-slate-900 tabular-nums">
                    {formatINR(activeMonthStats.expense, { compact: true })}
                  </span>
                </div>
              </div>

              <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
                {categoryBreakdown.map((item) => {
                  const pct =
                    activeMonthStats.expense > 0
                      ? Math.round((item.value / activeMonthStats.expense) * 100)
                      : 0;
                  return (
                    <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate font-medium text-slate-700">{item.name}</span>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <span className="font-semibold text-slate-900">{formatINR(item.value)}</span>
                        <span className="ml-1.5 text-slate-400">({pct}%)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Student Expense Breakdown (8 Core Categories) */}
      <div className="card-premium rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Student Expense Breakdown
            </h3>
            <p className="text-xs text-slate-500">
              Essential PG &amp; college spending categories for {formatMonthLabel(selectedMonth)}
            </p>
          </div>
          <Link
            to="/budgets"
            className="text-xs font-semibold text-violet-600 hover:text-violet-700"
          >
            Set Category Limits →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {studentBreakdownItems.map(({ cat, spent, budget, sharePct, overBudget }) => (
            <div
              key={cat.id}
              className={`rounded-xl border p-4 transition ${
                overBudget
                  ? 'border-rose-200 bg-rose-50/40'
                  : 'border-slate-200/80 bg-slate-50/50 hover:border-violet-200 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <CategoryIcon icon={cat.icon} color={cat.color} size={15} />
                  <span className="truncate text-xs font-bold text-slate-800">{cat.name}</span>
                </div>
                {overBudget && (
                  <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                    Over
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-display text-lg font-extrabold text-slate-900 tabular-nums">
                  {formatINR(spent)}
                </span>
                <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                  {sharePct}% of spend
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      budget > 0
                        ? Math.min(100, Math.round((spent / budget) * 100))
                        : Math.min(100, sharePct)
                    }%`,
                    backgroundColor: overBudget ? '#EF4444' : cat.color,
                  }}
                />
              </div>
              {budget > 0 && (
                <p className="mt-1.5 text-[11px] text-slate-500 tabular-nums">
                  Limit: {formatINR(budget)}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Row 3: Savings Section + Daily Spending & Recent Transactions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Monthly Savings Tracker + Daily Spending & Budget Watchlist */}
        <div className="space-y-6 lg:col-span-5">
          {/* Savings Section */}
          <div className="card-premium rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <PiggyBank size={18} />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Monthly Savings &amp; Goal
                  </h3>
                  <p className="text-xs text-slate-500">
                    Auto-calculated from allowance minus expenses
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={openAllowanceModal}
                className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-violet-50 hover:text-violet-700"
              >
                Edit Goal
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-center">
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase">Monthly Savings</p>
                <p className="font-display mt-1 text-base font-extrabold text-emerald-600 tabular-nums">
                  {formatINR(activeMonthStats.monthlySavings)}
                </p>
              </div>
              <div className="border-x border-slate-200/80 px-1">
                <p className="text-[10px] font-semibold text-slate-500 uppercase">Savings Goal</p>
                <p className="font-display mt-1 text-base font-extrabold text-slate-900 tabular-nums">
                  {formatINR(activeMonthStats.savingsGoal)}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-500 uppercase">Remaining</p>
                <p className="font-display mt-1 text-base font-extrabold text-violet-700 tabular-nums">
                  {formatINR(activeMonthStats.amountRemainingToGoal)}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                  {activeMonthStats.amountRemainingToGoal === 0 &&
                  activeMonthStats.savingsGoal > 0 ? (
                    <>
                      <CheckCircle2 size={14} className="text-emerald-600" /> Savings Goal Reached!
                    </>
                  ) : (
                    <>
                      <Target size={14} className="text-violet-600" />{' '}
                      {formatINR(activeMonthStats.amountRemainingToGoal)} left to reach goal
                    </>
                  )}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {activeMonthStats.savingsGoalPct}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                  style={{ width: `${activeMonthStats.savingsGoalPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Daily Spending Overview & Budget Watchlist */}
          <div className="card-premium flex flex-col justify-between rounded-2xl p-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Daily Spending Pulse
                  </h3>
                  <p className="text-xs text-slate-500">Day-wise student expenses &amp; top budgets</p>
                </div>
                <BarChart2 size={18} className="text-violet-600" />
              </div>

              <div className="h-40 w-full">
                {dailySpendingData.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    No daily spending recorded for this selection.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailySpendingData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                      <YAxis
                        tickFormatter={(v) => formatINR(v, { compact: true })}
                        tick={{ fontSize: 10, fill: '#64748B' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<ChartTooltip />} />
                      <Bar dataKey="Spending" fill="#0B132B" radius={[5, 5, 0, 0]} maxBarSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold tracking-wide text-slate-700 uppercase">
                  Category Budget Watchlist
                </span>
                <Link
                  to="/budgets"
                  className="text-xs font-semibold text-violet-600 hover:text-violet-700"
                >
                  Manage All →
                </Link>
              </div>
              <div className="space-y-3.5">
                {topBudgets.length === 0 ? (
                  <p className="text-xs text-slate-400">No budgets configured for this month.</p>
                ) : (
                  topBudgets.map(({ catId, cat, limit, spent }) => (
                    <div key={catId}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{cat?.name || 'Category'}</span>
                        <span className="text-slate-500 tabular-nums">
                          {formatINR(spent)} / {formatINR(limit)}
                        </span>
                      </div>
                      <BudgetProgressBar spent={spent} limit={limit} compact />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Recent Transactions */}
        <div className="card-premium rounded-2xl p-6 lg:col-span-7">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Recent Transactions
              </h3>
              <p className="text-xs text-slate-500">Latest student entries in {formatMonthLabel(selectedMonth)}</p>
            </div>
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-violet-50 hover:text-violet-700"
            >
              View All <ArrowRight size={13} />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-16 text-center">
              <Sparkles size={28} className="mb-2 text-violet-500" />
              <p className="text-sm font-semibold text-slate-700">No expenses recorded yet</p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Add PG rent, food, or transportation expenses to see your balance and charts update automatically.
              </p>
              <button
                type="button"
                onClick={() => navigate('/transactions/new')}
                className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
              >
                + Add First Expense
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => {
                const cat = categoryMap[tx.categoryId];
                const isIncome = tx.type === 'income';
                return (
                  <div
                    key={tx.id}
                    className="group flex items-center justify-between gap-3 py-3.5 transition first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <CategoryIcon icon={cat?.icon} color={cat?.color} size={17} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{tx.title}</p>
                        <p className="truncate text-xs text-slate-500">
                          {cat?.name || 'Expense'} • {formatDate(tx.date)} • {tx.paymentMethod}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span
                        className={`font-display mr-1 text-sm font-bold tabular-nums ${
                          isIncome ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/transactions/edit/${tx.id}`)}
                        title="Edit expense"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-50 hover:text-violet-700"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(tx)}
                        title="Delete expense"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Update Monthly Allowance & Savings Goal Modal */}
      <Modal
        isOpen={allowanceModalOpen}
        onClose={() => setAllowanceModalOpen(false)}
        title="Manage Monthly Allowance & Savings Goal"
        subtitle={`Applies to ${formatMonthLabel(effectiveMonth)}`}
      >
        <form onSubmit={handleSaveAllowanceAndGoal} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monthly Allowance Received (₹ INR)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              required
              value={allowanceInput}
              onChange={(e) => setAllowanceInput(e.target.value)}
              placeholder="e.g. 12000"
              className="font-display w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-lg font-bold text-slate-900 tabular-nums focus:border-violet-500 focus:bg-white focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {[8000, 10000, 12000, 15000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAllowanceInput(String(preset))}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                >
                  {formatINR(preset)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Monthly Savings Goal (₹ INR)
            </label>
            <input
              type="number"
              min="0"
              step="100"
              required
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="e.g. 2500"
              className="font-display w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-base font-bold text-slate-900 tabular-nums focus:border-violet-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setAllowanceModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-5 py-2 text-xs font-semibold text-white hover:bg-violet-700"
            >
              Save Allowance &amp; Goal
            </button>
          </div>
        </form>
      </Modal>

      {/* Reset Demo Data Modal */}
      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Demonstration Data"
        subtitle="Choose how you want to reset SmartSpend for your presentation."
        maxWidth="max-w-md"
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              resetToDemoData();
              setResetModalOpen(false);
            }}
            className="w-full rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-left transition hover:bg-violet-100/70"
          >
            <p className="font-display text-sm font-bold text-violet-950">
              Restore Full Student Sample Data
            </p>
            <p className="mt-1 text-xs text-violet-800">
              Loads ₹12,000 monthly allowance, PG rent, food, groceries, and 6 months of realistic charts.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              startFreshDemo();
              setResetModalOpen(false);
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:bg-slate-100"
          >
            <p className="font-display text-sm font-bold text-slate-900">
              Start Fresh Demonstration (Blank ₹0)
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Clears all expenses and resets allowance to ₹0 so you can manually enter ₹12,000 and add expenses live.
            </p>
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteTransaction(deleteTarget.id)}
        title="Delete Expense"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" (${formatINR(
                deleteTarget.amount
              )})? Your available balance will update automatically.`
            : ''
        }
        confirmLabel="Delete Expense"
      />
    </div>
  );
}
