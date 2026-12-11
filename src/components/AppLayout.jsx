import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  PlusCircle,
  Tags,
  Target,
  BarChart3,
  FileSpreadsheet,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  Calendar,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatINR, formatMonthLabel } from '../utils/formatters';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transaction History', icon: ArrowLeftRight },
  { to: '/transactions/new', label: 'Add Expense', icon: PlusCircle },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/budgets', label: 'Budget Management', icon: Target },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileSpreadsheet },
];

const PAGE_META = {
  '/dashboard': {
    title: 'Student Expense Dashboard',
    subtitle: 'Track monthly allowance, PG living expenses, balance, and savings',
  },
  '/transactions': {
    title: 'Transaction History',
    subtitle: 'Search, filter, edit, delete, and export your student expenses',
  },
  '/transactions/new': {
    title: 'Add Student Expense',
    subtitle: 'Record PG rent, food, groceries, transport, or college spending',
  },
  '/categories': {
    title: 'Expense Categories',
    subtitle: 'Manage student living expense categories and inflows',
  },
  '/budgets': {
    title: 'Budget Management',
    subtitle: 'Set monthly category spending limits and monitor budget alerts',
  },
  '/analytics': {
    title: 'Analytics & Trends',
    subtitle: 'Monthly student spending trends and category-wise expense distribution',
  },
  '/reports': {
    title: 'Student Expense Reports',
    subtitle: 'Printable monthly allowance & expense statements with CSV export',
  },
  '/settings': {
    title: 'Profile & Settings',
    subtitle: 'Manage student details, allowance defaults, and demo data reset',
  },
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const {
    user,
    logoutUser,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    activeMonthStats,
  } = useFinance();

  const isEditRoute = location.pathname.startsWith('/transactions/edit/');
  const meta = isEditRoute
    ? { title: 'Edit Transaction', subtitle: 'Modify transaction amount, category, or metadata' }
    : PAGE_META[location.pathname] || PAGE_META['/dashboard'];

  const initials = (user?.name || 'User')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0B132B] text-slate-200">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <NavLink
          to="/dashboard"
          onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-600/30">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <span className="font-display block text-lg font-bold tracking-tight text-white">
              SmartSpend
            </span>
            <span className="block text-[10px] font-medium tracking-widest text-violet-300/80 uppercase">
              Student PG Budget
            </span>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Quick Action */}
      <div className="px-4 pt-5 pb-2">
        <button
          type="button"
          onClick={() => {
            setSidebarOpen(false);
            navigate('/transactions/new');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500 active:scale-[0.99]"
        >
          <Plus size={17} strokeWidth={2.4} />
          Add Expense
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
          Workspace
        </p>
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/transactions'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-violet-600/20 text-white shadow-xs ring-1 ring-violet-400/30'
                    : 'text-slate-300/85 hover:bg-white/6 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={`shrink-0 transition-colors ${
                      isActive ? 'text-violet-400' : 'text-slate-400 group-hover:text-violet-300'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        <div className="pt-4">
          <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Account
          </p>
          <NavLink
            to="/settings"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-violet-600/20 text-white ring-1 ring-violet-400/30'
                  : 'text-slate-300/85 hover:bg-white/6 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Settings
                  size={18}
                  className={`shrink-0 ${
                    isActive ? 'text-violet-400' : 'text-slate-400 group-hover:text-violet-300'
                  }`}
                />
                <span>Profile &amp; Settings</span>
              </>
            )}
          </NavLink>
        </div>
      </nav>

      {/* Bottom User Card */}
      <div className="border-t border-white/10 p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-rose-300"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F8FC] text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 left-0 z-30 w-64">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Sticky Header */}
        <header className="no-print sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-xs hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={19} />
              </button>
              <div className="min-w-0">
                <h1 className="font-display truncate text-lg font-bold text-slate-900 sm:text-xl">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-xs text-slate-500 sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              {/* Active Month Selector */}
              <div className="relative flex shrink-0 items-center">
                <Calendar
                  size={15}
                  className="pointer-events-none absolute left-3 text-violet-600"
                />
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  aria-label="Select active month"
                  className="h-9 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50/80 pr-7 pl-8 text-xs font-semibold whitespace-nowrap text-slate-700 transition hover:border-violet-300 focus:border-violet-500 focus:bg-white focus:outline-none sm:text-sm"
                >
                  <option value="all">All Time</option>
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>
                      {formatMonthLabel(m, true)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget Alerts Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAlertsOpen((o) => !o)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-violet-300 hover:text-violet-700"
                  aria-label="Budget alerts"
                >
                  <Bell size={17} />
                  {activeMonthStats.alerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {activeMonthStats.alerts.length}
                    </span>
                  )}
                </button>

                {alertsOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setAlertsOpen(false)}
                    />
                    <div className="absolute right-0 z-30 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                        <span className="text-xs font-bold tracking-wide text-slate-900 uppercase">
                          Budget Alerts
                        </span>
                        <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                          {formatMonthLabel(
                            selectedMonth === 'all' ? '2026-12' : selectedMonth,
                            true
                          )}
                        </span>
                      </div>
                      <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                        {activeMonthStats.alerts.length === 0 ? (
                          <div className="flex flex-col items-center px-4 py-6 text-center">
                            <CheckCircle2 size={24} className="mb-2 text-emerald-500" />
                            <p className="text-sm font-medium text-slate-800">All budgets healthy</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              No categories have crossed your {user.alertThreshold || 80}% alert threshold.
                            </p>
                          </div>
                        ) : (
                          activeMonthStats.alerts.map((al) => (
                            <div
                              key={al.id}
                              onClick={() => {
                                setAlertsOpen(false);
                                navigate('/budgets');
                              }}
                              className="flex cursor-pointer items-start gap-3 px-4 py-3 transition hover:bg-slate-50"
                            >
                              <AlertTriangle
                                size={17}
                                className={`mt-0.5 shrink-0 ${
                                  al.severity === 'danger' ? 'text-rose-500' : 'text-amber-500'
                                }`}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-slate-900">
                                  {al.categoryName} ({al.pct}% used)
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                                  {formatINR(al.spent)} spent of {formatINR(al.limit)}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Quick Add Button (Desktop) */}
              <button
                type="button"
                onClick={() => navigate('/transactions/new')}
                className="hidden h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#0B132B] px-3.5 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition hover:bg-violet-700 sm:inline-flex"
              >
                <Plus size={15} />
                Add Expense
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
