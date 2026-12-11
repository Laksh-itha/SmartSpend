import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Sparkles, TrendingUp, CreditCard, Award } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import ChartTooltip from '../components/ChartTooltip';
import CategoryIcon from '../components/CategoryIcon';
import {
  formatDate,
  formatINR,
  formatMonthLabel,
  getMonthKey,
  getPreviousMonthKey,
} from '../utils/formatters';

const PAYMENT_COLORS = ['#6D28D9', '#0B132B', '#0EA5E9', '#059669', '#F59E0B'];

export default function AnalyticsPage() {
  const {
    transactions,
    categoryMap,
    selectedMonth,
    availableMonths,
    getAllowanceForMonth,
    activeMonthStats,
  } = useFinance();

  const effectiveMonth = selectedMonth === 'all' ? '2026-12' : selectedMonth;
  const prevMonth = getPreviousMonthKey(effectiveMonth);

  // 1. 6-month Allowance, Expenses & Net Savings trend
  const cashflowComboData = useMemo(() => {
    const monthKeys = availableMonths
      .filter((m) => m !== 'all')
      .sort()
      .slice(-6);

    return monthKeys.map((m) => {
      const monthTx = transactions.filter((tx) => getMonthKey(tx.date) === m);
      const extraIn = monthTx
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + t.amount, 0);
      const expense = monthTx
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + t.amount, 0);
      const allowance = getAllowanceForMonth(m) + extraIn;
      return {
        monthKey: m,
        label: formatMonthLabel(m, true),
        Allowance: allowance,
        Expenses: expense,
        Savings: Math.max(0, allowance - expense),
      };
    });
  }, [availableMonths, transactions, getAllowanceForMonth]);

  // 2. Category Spend Comparison: Active Month vs Previous Month
  const categoryCompareData = useMemo(() => {
    const currMap = {};
    const prevMap = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const m = getMonthKey(t.date);
        if (m === effectiveMonth) currMap[t.categoryId] = (currMap[t.categoryId] || 0) + t.amount;
        if (m === prevMonth) prevMap[t.categoryId] = (prevMap[t.categoryId] || 0) + t.amount;
      });

    const allIds = new Set([...Object.keys(currMap), ...Object.keys(prevMap)]);
    return Array.from(allIds)
      .map((id) => ({
        name: categoryMap[id]?.name || 'Other',
        Current: currMap[id] || 0,
        Previous: prevMap[id] || 0,
      }))
      .sort((a, b) => b.Current + b.Previous - (a.Current + a.Previous))
      .slice(0, 8);
  }, [transactions, effectiveMonth, prevMonth, categoryMap]);

  // 3. Category-wise Expense Distribution for active month
  const categoryDistribution = useMemo(() => {
    const map = {};
    activeMonthStats.transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        map[t.categoryId] = (map[t.categoryId] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([catId, value]) => ({
        id: catId,
        name: categoryMap[catId]?.name || 'Other Expenses',
        color: categoryMap[catId]?.color || '#64748B',
        value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [activeMonthStats.transactions, categoryMap]);

  // 4. Payment Method Breakdown
  const paymentBreakdown = useMemo(() => {
    const map = {};
    activeMonthStats.transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const pm = t.paymentMethod || 'UPI';
        map[pm] = (map[pm] || 0) + t.amount;
      });
    return Object.entries(map)
      .map(([name, value], idx) => ({
        name,
        value,
        color: PAYMENT_COLORS[idx % PAYMENT_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [activeMonthStats.transactions]);

  // 5. Highest Single Student Expenses
  const topExpenses = useMemo(() => {
    return [...activeMonthStats.transactions]
      .filter((t) => t.type === 'expense')
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [activeMonthStats.transactions]);

  const savingsRate =
    activeMonthStats.totalFunds > 0
      ? Math.round((activeMonthStats.monthlySavings / activeMonthStats.totalFunds) * 100)
      : 0;

  const avgExpenseTx = useMemo(() => {
    const exp = activeMonthStats.transactions.filter((t) => t.type === 'expense');
    if (exp.length === 0) return 0;
    return Math.round(exp.reduce((s, t) => s + t.amount, 0) / exp.length);
  }, [activeMonthStats.transactions]);

  return (
    <div className="space-y-6">
      {/* Top Insights Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="card-premium rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Allowance Savings Rate</span>
            <TrendingUp size={17} className="text-emerald-600" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-slate-900 tabular-nums">
            {savingsRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {savingsRate >= 20
              ? 'Healthy monthly savings from your student allowance'
              : 'Try trimming food or personal spending to hit 20%+ savings'}
          </p>
        </div>

        <div className="card-premium rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Avg Expense Entry</span>
            <CreditCard size={17} className="text-violet-600" />
          </div>
          <p className="font-display mt-2 text-3xl font-extrabold text-slate-900 tabular-nums">
            {formatINR(avgExpenseTx)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across {activeMonthStats.transactions.filter((t) => t.type === 'expense').length} student expense entries
          </p>
        </div>

        <div className="card-premium rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase">Top Expense Category</span>
            <Award size={17} className="text-amber-500" />
          </div>
          <p className="font-display mt-2 text-2xl font-extrabold text-slate-900">
            {categoryDistribution[0]?.name || '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {categoryDistribution[0]
              ? `${formatINR(categoryDistribution[0].value)} spent this period`
              : 'No expenses recorded'}
          </p>
        </div>
      </div>

      {/* Combo Chart: 6-Month Spending & Allowance Trend */}
      <div className="card-premium rounded-2xl p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Monthly Spending &amp; Allowance Trend
            </h3>
            <p className="text-xs text-slate-500">
              Comparing 6-month student allowance, total expenses, and retained savings
            </p>
          </div>
          <span className="hidden items-center gap-1 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 sm:inline-flex">
            <Sparkles size={13} /> 6-Month View
          </span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={cashflowComboData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v) => formatINR(v, { compact: true })}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Bar dataKey="Allowance" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="Expenses" fill="#0B132B" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Line
                type="monotone"
                dataKey="Savings"
                stroke="#7C3AED"
                strokeWidth={3}
                dot={{ r: 4, fill: '#7C3AED' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Comparison + Category-Wise Expense Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card-premium rounded-2xl p-6 lg:col-span-7">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Month-over-Month Student Category Comparison
            </h3>
            <p className="text-xs text-slate-500">
              {formatMonthLabel(effectiveMonth, true)} vs {formatMonthLabel(prevMonth, true)}
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryCompareData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatINR(v, { compact: true })}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  name={formatMonthLabel(effectiveMonth, true)}
                  dataKey="Current"
                  fill="#7C3AED"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={24}
                />
                <Bar
                  name={formatMonthLabel(prevMonth, true)}
                  dataKey="Previous"
                  fill="#CBD5E1"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-premium rounded-2xl p-6 lg:col-span-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-slate-900">
              Category-Wise Expense Distribution
            </h3>
            <p className="text-xs text-slate-500">{formatMonthLabel(selectedMonth)} share by category</p>
          </div>

          {categoryDistribution.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-400">
              No expense data available.
            </div>
          ) : (
            <>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={78}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryDistribution.map((item) => (
                        <Cell key={item.id} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 max-h-36 space-y-2 overflow-y-auto pr-1">
                {categoryDistribution.map((cat) => {
                  const pct =
                    activeMonthStats.expense > 0
                      ? Math.round((cat.value / activeMonthStats.expense) * 100)
                      : 0;
                  return (
                    <div key={cat.id} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium text-slate-700">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatINR(cat.value)} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Largest Individual Expenses + Payment Channel Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card-premium rounded-2xl p-6 lg:col-span-8">
          <h3 className="font-display text-base font-bold text-slate-900">
            Highest Student Expenses ({formatMonthLabel(selectedMonth)})
          </h3>
          <p className="mb-4 text-xs text-slate-500">Top 5 largest single expenses</p>

          {topExpenses.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">No expenses in this period.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {topExpenses.map((tx) => {
                const cat = categoryMap[tx.categoryId];
                return (
                  <div
                    key={tx.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <CategoryIcon icon={cat?.icon} color={cat?.color} size={15} />
                      <span className="text-[11px] font-medium text-slate-400">
                        {formatDate(tx.date)}
                      </span>
                    </div>
                    <p className="mt-3 truncate text-sm font-bold text-slate-900">{tx.title}</p>
                    <p className="truncate text-xs text-slate-500">{cat?.name || tx.merchant}</p>
                    <p className="font-display mt-2 text-base font-extrabold text-rose-600 tabular-nums">
                      {formatINR(tx.amount)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card-premium rounded-2xl p-6 lg:col-span-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Payment Modes Used
          </h3>
          <p className="mb-4 text-xs text-slate-500">UPI vs Cash vs Card split</p>
          {paymentBreakdown.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No expenses recorded.</p>
          ) : (
            <div className="space-y-3">
              {paymentBreakdown.map((pm) => {
                const pct =
                  activeMonthStats.expense > 0
                    ? Math.round((pm.value / activeMonthStats.expense) * 100)
                    : 0;
                return (
                  <div key={pm.name}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{pm.name}</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {formatINR(pm.value)} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: pm.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
