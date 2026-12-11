import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Download,
  Edit3,
  Trash2,
  Filter,
  ArrowUpDown,
  RotateCcw,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import CategoryIcon from '../components/CategoryIcon';
import { ConfirmDialog } from '../components/Modal';
import { PAYMENT_METHODS } from '../data/seedData';
import { downloadCSV, formatDate, formatINR, getMonthKey } from '../utils/formatters';

export default function TransactionsPage() {
  const navigate = useNavigate();
  const {
    transactions,
    categories,
    categoryMap,
    selectedMonth,
    activeMonthStats,
    user,
    deleteTransaction,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [respectHeaderMonth, setRespectHeaderMonth] = useState(false);
  const [sortBy, setSortBy] = useState('date-desc');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (respectHeaderMonth && selectedMonth !== 'all') {
          if (getMonthKey(tx.date) !== selectedMonth) return false;
        }
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) return false;
        if (paymentFilter !== 'all' && tx.paymentMethod !== paymentFilter) return false;
        if (q) {
          const catName = categoryMap[tx.categoryId]?.name?.toLowerCase() || '';
          const haystack = `${tx.title} ${tx.merchant || ''} ${tx.notes || ''} ${tx.paymentMethod} ${catName}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date-desc') return b.date.localeCompare(a.date);
        if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
        if (sortBy === 'amount-desc') return b.amount - a.amount;
        if (sortBy === 'amount-asc') return a.amount - b.amount;
        return 0;
      });
  }, [
    transactions,
    search,
    typeFilter,
    categoryFilter,
    paymentFilter,
    respectHeaderMonth,
    selectedMonth,
    sortBy,
    categoryMap,
  ]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    filtered.forEach((t) => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    return { income, expense, net: income - expense };
  }, [filtered]);

  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setPaymentFilter('all');
    setRespectHeaderMonth(false);
    setSortBy('date-desc');
  };

  const handleExport = () => {
    const rows = filtered.map((tx) => ({
      Date: tx.date,
      Type: tx.type.toUpperCase(),
      Title: tx.title,
      Merchant: tx.merchant || '',
      Category: categoryMap[tx.categoryId]?.name || '',
      PaymentMethod: tx.paymentMethod,
      AmountINR: tx.amount,
      Notes: tx.notes || '',
    }));
    downloadCSV(`smartspend-transactions-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  const rowPadding = user?.compactMode ? 'py-2.5' : 'py-3.5';

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="card-premium rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by expense name, description, merchant, or category..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExport}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <Download size={15} />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => navigate('/transactions/new')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Plus size={15} />
              Add Expense
            </button>
          </div>
        </div>

        {/* Secondary Filters */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-3.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Filter size={13} /> Filters:
          </span>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-violet-500 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses Only</option>
            <option value="income">Income Only</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-violet-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-violet-500 focus:outline-none"
          >
            <option value="all">All Payment Modes</option>
            {PAYMENT_METHODS.map((pm) => (
              <option key={pm} value={pm}>
                {pm}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
            <ArrowUpDown size={13} className="text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent focus:outline-none"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={respectHeaderMonth}
              onChange={(e) => setRespectHeaderMonth(e.target.checked)}
              className="accent-violet-600"
            />
            Active Month Only
          </label>

          {(search ||
            typeFilter !== 'all' ||
            categoryFilter !== 'all' ||
            paymentFilter !== 'all' ||
            respectHeaderMonth) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-violet-600 hover:bg-violet-50"
            >
              <RotateCcw size={13} /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Filtered Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-premium rounded-xl px-4 py-3">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Matching Entries</p>
          <p className="font-display mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
            {filtered.length}
          </p>
        </div>
        <div className="card-premium rounded-xl px-4 py-3">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Monthly Allowance</p>
          <p className="font-display mt-0.5 text-lg font-bold text-emerald-600 tabular-nums">
            {formatINR(activeMonthStats.monthlyAllowance)}
          </p>
        </div>
        <div className="card-premium rounded-xl px-4 py-3">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Filtered Expenses</p>
          <p className="font-display mt-0.5 text-lg font-bold text-rose-600 tabular-nums">
            -{formatINR(summary.expense)}
          </p>
        </div>
        <div className="card-premium rounded-xl px-4 py-3">
          <p className="text-[11px] font-semibold text-slate-500 uppercase">Available Balance</p>
          <p
            className={`font-display mt-0.5 text-lg font-bold tabular-nums ${
              activeMonthStats.availableBalance >= 0 ? 'text-slate-900' : 'text-rose-600'
            }`}
          >
            {formatINR(activeMonthStats.availableBalance)}
          </p>
        </div>
      </div>

      {/* Transactions Table (Desktop) & Cards (Mobile) */}
      <div className="card-premium overflow-hidden rounded-2xl">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="font-display text-base font-bold text-slate-800">
              No matching transactions found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search query or clearing active filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Expense Name</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Category</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Date</th>
                    <th className="px-4 py-3.5 whitespace-nowrap">Payment Mode</th>
                    <th className="px-4 py-3.5 text-right whitespace-nowrap">Amount (₹)</th>
                    <th className="px-5 py-3.5 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((tx) => {
                    const cat = categoryMap[tx.categoryId];
                    const isIncome = tx.type === 'income';
                    return (
                      <tr key={tx.id} className="transition hover:bg-violet-50/30">
                        <td className={`px-5 ${rowPadding}`}>
                          <div className="flex items-center gap-3">
                            <CategoryIcon icon={cat?.icon} color={cat?.color} size={16} />
                            <div className="min-w-0 max-w-[230px]">
                              <p className="truncate font-semibold text-slate-900">{tx.title}</p>
                              <p className="truncate text-xs text-slate-500">
                                {tx.notes || tx.merchant || 'Student expense entry'}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className={`px-4 whitespace-nowrap ${rowPadding}`}>
                          <span
                            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap"
                            style={{
                              backgroundColor: `${cat?.color || '#64748B'}15`,
                              color: cat?.color || '#334155',
                            }}
                          >
                            {cat?.name || 'Uncategorized'}
                          </span>
                        </td>
                        <td className={`px-4 text-xs font-medium whitespace-nowrap text-slate-600 ${rowPadding}`}>
                          {formatDate(tx.date)}
                        </td>
                        <td className={`px-4 whitespace-nowrap ${rowPadding}`}>
                          <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-slate-700">
                            {tx.paymentMethod}
                          </span>
                        </td>
                        <td
                          className={`font-display px-4 text-right font-bold whitespace-nowrap tabular-nums ${rowPadding} ${
                            isIncome ? 'text-emerald-600' : 'text-slate-900'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </td>
                        <td className={`px-5 text-right whitespace-nowrap ${rowPadding}`}>
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => navigate(`/transactions/edit/${tx.id}`)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-violet-100/70 hover:text-violet-700"
                              title="Edit"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(tx)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-100/70 hover:text-rose-600"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Card List */}
            <div className="divide-y divide-slate-100 lg:hidden">
              {filtered.map((tx) => {
                const cat = categoryMap[tx.categoryId];
                const isIncome = tx.type === 'income';
                return (
                  <div key={tx.id} className="flex items-center justify-between gap-3 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <CategoryIcon icon={cat?.icon} color={cat?.color} size={16} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{tx.title}</p>
                        <p className="truncate text-xs text-slate-500">
                          {cat?.name} • {formatDate(tx.date)}
                        </p>
                        <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          {tx.paymentMethod}
                        </span>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className={`font-display text-sm font-bold tabular-nums ${
                          isIncome ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        {isIncome ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/transactions/edit/${tx.id}`)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-violet-50 hover:text-violet-700"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(tx)}
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteTransaction(deleteTarget.id)}
        title="Delete Transaction"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}" (${formatINR(
                deleteTarget.amount
              )})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Entry"
      />
    </div>
  );
}
