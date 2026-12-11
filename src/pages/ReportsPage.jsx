import React, { useMemo, useState } from 'react';
import { Printer, Download, FileSpreadsheet, CalendarRange } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { downloadCSV, formatDate, formatINR, formatMonthLabel, getMonthKey } from '../utils/formatters';

export default function ReportsPage() {
  const { user, transactions, categoryMap, budgets, availableMonths, getAllowanceForMonth } =
    useFinance();

  const [periodMode, setPeriodMode] = useState('month'); // month | all | custom
  const [reportMonth, setReportMonth] = useState('2026-12');
  const [startDate, setStartDate] = useState('2026-10-01');
  const [endDate, setEndDate] = useState('2026-12-09');

  const scopedTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        if (periodMode === 'month') return getMonthKey(tx.date) === reportMonth;
        if (periodMode === 'custom') return tx.date >= startDate && tx.date <= endDate;
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, periodMode, reportMonth, startDate, endDate]);

  const metrics = useMemo(() => {
    let extraIncome = 0;
    let expense = 0;
    const catTotals = {};

    scopedTransactions.forEach((tx) => {
      if (tx.type === 'income') {
        extraIncome += tx.amount;
      } else {
        expense += tx.amount;
      }
      if (!catTotals[tx.categoryId]) {
        catTotals[tx.categoryId] = {
          category: categoryMap[tx.categoryId],
          type: tx.type,
          count: 0,
          total: 0,
        };
      }
      catTotals[tx.categoryId].count += 1;
      catTotals[tx.categoryId].total += tx.amount;
    });

    let allowance = 0;
    if (periodMode === 'month') {
      allowance = getAllowanceForMonth(reportMonth);
    } else if (periodMode === 'all') {
      availableMonths.forEach((m) => {
        if (m !== 'all') allowance += getAllowanceForMonth(m);
      });
    } else {
      allowance = getAllowanceForMonth(getMonthKey(endDate));
    }

    const totalFunds = allowance + extraIncome;
    const netSavings = Math.max(0, totalFunds - expense);
    const savingsRate = totalFunds > 0 ? Math.round((netSavings / totalFunds) * 100) : 0;
    const budgetTotal =
      periodMode === 'month'
        ? Object.values(budgets[reportMonth] || {}).reduce((s, v) => s + Number(v || 0), 0)
        : 0;

    return {
      allowance,
      extraIncome,
      income: totalFunds,
      expense,
      netSavings,
      savingsRate,
      budgetTotal,
      breakdown: Object.values(catTotals).sort((a, b) => b.total - a.total),
    };
  }, [scopedTransactions, categoryMap, budgets, periodMode, reportMonth, availableMonths, endDate, getAllowanceForMonth]);

  const periodLabel =
    periodMode === 'month'
      ? formatMonthLabel(reportMonth)
      : periodMode === 'custom'
      ? `${formatDate(startDate)} – ${formatDate(endDate)}`
      : 'All Recorded History';

  const handleExportStatementCSV = () => {
    const rows = scopedTransactions.map((tx) => ({
      Date: tx.date,
      Type: tx.type.toUpperCase(),
      Title: tx.title,
      Merchant: tx.merchant || '',
      Category: categoryMap[tx.categoryId]?.name || '',
      PaymentMethod: tx.paymentMethod,
      AmountINR: tx.amount,
    }));
    downloadCSV(`smartspend-statement-${periodMode}.csv`, rows);
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="no-print card-premium flex flex-col justify-between gap-4 rounded-2xl p-5 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            {[
              { id: 'month', label: 'Monthly' },
              { id: 'custom', label: 'Custom Range' },
              { id: 'all', label: 'All Time' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriodMode(p.id)}
                className={`rounded-lg px-3.5 py-2 transition ${
                  periodMode === p.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {periodMode === 'month' && (
            <select
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-violet-500 focus:outline-none"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          )}

          {periodMode === 'custom' && (
            <div className="flex items-center gap-2 text-xs">
              <CalendarRange size={15} className="text-slate-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportStatementCSV}
            disabled={scopedTransactions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <Download size={15} /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B132B] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
          >
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Financial Statement */}
      <div className="print-container card-premium rounded-2xl p-6 sm:p-8">
        {/* Statement Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-violet-700">
              <FileSpreadsheet size={18} />
              <span className="text-xs font-bold tracking-wider uppercase">
                SmartSpend Student Expense Report
              </span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
              {periodLabel}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Student: <strong className="text-slate-700">{user?.name}</strong> • {user?.pgName || 'PG Resident'} ({user?.email})
            </p>
          </div>
          <div className="text-left text-xs text-slate-500 sm:text-right">
            <p>Currency: Indian Rupee (INR ₹)</p>
            <p>Total Entries: {scopedTransactions.length}</p>
            <p>Generated: {new Date().toLocaleDateString('en-IN')}</p>
          </div>
        </div>

        {/* Executive KPI Summary */}
        <div className="my-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">Allowance &amp; Funds</p>
            <p className="font-display mt-1 text-xl font-bold text-emerald-600 tabular-nums">
              {formatINR(metrics.income)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">Total Expenses</p>
            <p className="font-display mt-1 text-xl font-bold text-rose-600 tabular-nums">
              {formatINR(metrics.expense)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">Monthly Savings</p>
            <p className="font-display mt-1 text-xl font-bold text-slate-900 tabular-nums">
              {formatINR(metrics.netSavings)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <p className="text-[11px] font-semibold text-slate-500 uppercase">Savings Rate</p>
            <p className="font-display mt-1 text-xl font-bold text-violet-700 tabular-nums">
              {metrics.savingsRate}%
            </p>
          </div>
        </div>

        {/* Category Summary Table */}
        <div className="mb-8">
          <h3 className="font-display mb-3 text-sm font-bold text-slate-900 uppercase">
            Category-Wise Summary
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-center">Entries</th>
                  <th className="px-4 py-3 text-right">Share</th>
                  <th className="px-4 py-3 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.breakdown.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                      No transactions in this reporting period.
                    </td>
                  </tr>
                ) : (
                  metrics.breakdown.map((row, i) => {
                    const base = row.type === 'income' ? metrics.income : metrics.expense;
                    const share = base > 0 ? Math.round((row.total / base) * 100) : 0;
                    return (
                      <tr key={i}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">
                          {row.category?.name || 'Uncategorized'}
                        </td>
                        <td className="px-4 py-2.5 capitalize">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              row.type === 'income'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-center text-slate-600 tabular-nums">
                          {row.count}
                        </td>
                        <td className="px-4 py-2.5 text-right text-slate-500 tabular-nums">
                          {share}%
                        </td>
                        <td className="font-display px-4 py-2.5 text-right font-bold text-slate-900 tabular-nums">
                          {formatINR(row.total)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Itemized Statement */}
        <div>
          <h3 className="font-display mb-3 text-sm font-bold text-slate-900 uppercase">
            Itemized Ledger
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Description</th>
                  <th className="px-4 py-2.5">Category</th>
                  <th className="px-4 py-2.5">Mode</th>
                  <th className="px-4 py-2.5 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="px-4 py-2 text-slate-600">{formatDate(tx.date)}</td>
                    <td className="px-4 py-2 font-medium text-slate-900">
                      {tx.title}
                      {tx.merchant ? ` (${tx.merchant})` : ''}
                    </td>
                    <td className="px-4 py-2 text-slate-600">
                      {categoryMap[tx.categoryId]?.name || '—'}
                    </td>
                    <td className="px-4 py-2 text-slate-500">{tx.paymentMethod}</td>
                    <td
                      className={`px-4 py-2 text-right font-bold tabular-nums ${
                        tx.type === 'income' ? 'text-emerald-600' : 'text-slate-900'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
