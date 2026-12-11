import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  DEFAULT_ALLOWANCES,
  DEFAULT_BUDGETS,
  DEFAULT_CATEGORIES,
  DEFAULT_TRANSACTIONS,
  DEFAULT_USER,
} from '../data/seedData';
import { getMonthKey, getPreviousMonthKey } from '../utils/formatters';

const STORAGE_KEYS = {
  AUTH: 'smartspend_student_auth_v2',
  ACCOUNTS: 'smartspend_student_accounts_v2',
  USER: 'smartspend_student_user_v2',
  ALLOWANCES: 'smartspend_student_allowances_v2',
  TRANSACTIONS: 'smartspend_student_transactions_v2',
  CATEGORIES: 'smartspend_student_categories_v2',
  BUDGETS: 'smartspend_student_budgets_v2',
  SELECTED_MONTH: 'smartspend_student_month_v2',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    readStorage(STORAGE_KEYS.AUTH, false)
  );
  const [accounts, setAccounts] = useState(() =>
    readStorage(STORAGE_KEYS.ACCOUNTS, [
      {
        id: DEFAULT_USER.id,
        name: DEFAULT_USER.name,
        email: DEFAULT_USER.email,
        password: 'Password@123',
      },
    ])
  );
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.USER, DEFAULT_USER));
  const [allowances, setAllowances] = useState(() =>
    readStorage(STORAGE_KEYS.ALLOWANCES, DEFAULT_ALLOWANCES)
  );
  const [transactions, setTransactions] = useState(() =>
    readStorage(STORAGE_KEYS.TRANSACTIONS, DEFAULT_TRANSACTIONS)
  );
  const [categories, setCategories] = useState(() =>
    readStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  );
  const [budgets, setBudgets] = useState(() =>
    readStorage(STORAGE_KEYS.BUDGETS, DEFAULT_BUDGETS)
  );
  const [selectedMonth, setSelectedMonth] = useState(() =>
    readStorage(STORAGE_KEYS.SELECTED_MONTH, '2026-12')
  );
  const [toasts, setToasts] = useState([]);

  useEffect(() => writeStorage(STORAGE_KEYS.AUTH, isAuthenticated), [isAuthenticated]);
  useEffect(() => writeStorage(STORAGE_KEYS.ACCOUNTS, accounts), [accounts]);
  useEffect(() => writeStorage(STORAGE_KEYS.USER, user), [user]);
  useEffect(() => writeStorage(STORAGE_KEYS.ALLOWANCES, allowances), [allowances]);
  useEffect(() => writeStorage(STORAGE_KEYS.TRANSACTIONS, transactions), [transactions]);
  useEffect(() => writeStorage(STORAGE_KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => writeStorage(STORAGE_KEYS.BUDGETS, budgets), [budgets]);
  useEffect(() => writeStorage(STORAGE_KEYS.SELECTED_MONTH, selectedMonth), [selectedMonth]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auth actions
  const loginUser = useCallback(
    ({ email, password }) => {
      const normalized = email.trim().toLowerCase();
      const found = accounts.find((acc) => acc.email.toLowerCase() === normalized);
      if (!found) {
        return { ok: false, error: 'No student account found with this email address.' };
      }
      if (found.password !== password) {
        return { ok: false, error: 'Incorrect password. Try Password@123 for the demo account.' };
      }
      setUser((prev) => ({
        ...prev,
        id: found.id,
        name: found.name,
        email: found.email,
      }));
      setIsAuthenticated(true);
      addToast(`Welcome back, ${found.name.split(' ')[0]}!`);
      return { ok: true };
    },
    [accounts, addToast]
  );

  const registerUser = useCallback(
    ({ name, email, password }) => {
      const normalized = email.trim().toLowerCase();
      if (accounts.some((acc) => acc.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newAccount = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        password,
      };
      setAccounts((prev) => [...prev, newAccount]);
      setUser((prev) => ({
        ...prev,
        id: newAccount.id,
        name: newAccount.name,
        email: newAccount.email,
      }));
      setIsAuthenticated(true);
      addToast('Student account created successfully!');
      return { ok: true };
    },
    [accounts, addToast]
  );

  const loginDemo = useCallback(() => {
    setUser((prev) => ({
      ...DEFAULT_USER,
      monthlyAllowance: prev?.monthlyAllowance ?? DEFAULT_USER.monthlyAllowance,
      savingsGoal: prev?.savingsGoal ?? DEFAULT_USER.savingsGoal,
    }));
    setIsAuthenticated(true);
    addToast('Signed in to Student Demo Workspace');
  }, [addToast]);

  const logoutUser = useCallback(() => {
    setIsAuthenticated(false);
    addToast('Signed out cleanly', 'info');
  }, [addToast]);

  // Allowance & Savings Goal Management
  const updateMonthlyAllowance = useCallback(
    (monthKey, amount) => {
      const targetMonth = monthKey === 'all' ? '2026-12' : monthKey;
      const safeAmount = Math.max(0, Number(amount) || 0);
      setAllowances((prev) => ({
        ...prev,
        [targetMonth]: safeAmount,
      }));
      setUser((prev) => ({
        ...prev,
        monthlyAllowance: safeAmount,
      }));
      addToast(`Monthly allowance updated to ₹${safeAmount.toLocaleString('en-IN')}`);
    },
    [addToast]
  );

  const updateSavingsGoal = useCallback(
    (goalAmount) => {
      const safeGoal = Math.max(0, Number(goalAmount) || 0);
      setUser((prev) => ({
        ...prev,
        savingsGoal: safeGoal,
      }));
      addToast(`Monthly savings goal set to ₹${safeGoal.toLocaleString('en-IN')}`);
    },
    [addToast]
  );

  // Transaction CRUD
  const addTransaction = useCallback(
    (payload) => {
      const newTx = {
        ...payload,
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount: Math.abs(Number(payload.amount) || 0),
      };
      setTransactions((prev) => [newTx, ...prev]);
      addToast(
        `${newTx.type === 'income' ? 'Extra Income' : 'Expense'} "${newTx.title}" recorded`
      );
      return newTx;
    },
    [addToast]
  );

  const updateTransaction = useCallback(
    (id, updates) => {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === id
            ? { ...tx, ...updates, amount: Math.abs(Number(updates.amount ?? tx.amount) || 0) }
            : tx
        )
      );
      addToast('Expense entry updated');
    },
    [addToast]
  );

  const deleteTransaction = useCallback(
    (id) => {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      addToast('Entry deleted', 'info');
    },
    [addToast]
  );

  // Category CRUD
  const addCategory = useCallback(
    (payload) => {
      const newCat = {
        ...payload,
        id: `cat-${Date.now()}`,
      };
      setCategories((prev) => [...prev, newCat]);
      addToast(`Category "${newCat.name}" added`);
      return newCat;
    },
    [addToast]
  );

  const updateCategory = useCallback(
    (id, updates) => {
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      );
      addToast('Category updated');
    },
    [addToast]
  );

  const deleteCategory = useCallback(
    (id) => {
      const inUse = transactions.some((tx) => tx.categoryId === id);
      if (inUse) {
        addToast('Cannot delete a category with existing expenses.', 'error');
        return false;
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      addToast('Category removed', 'info');
      return true;
    },
    [transactions, addToast]
  );

  // Budget CRUD
  const setCategoryBudget = useCallback(
    (monthKey, categoryId, limitAmount) => {
      const amount = Math.max(0, Number(limitAmount) || 0);
      setBudgets((prev) => ({
        ...prev,
        [monthKey]: {
          ...(prev[monthKey] || {}),
          [categoryId]: amount,
        },
      }));
      addToast('Category spending limit saved');
    },
    [addToast]
  );

  const deleteCategoryBudget = useCallback(
    (monthKey, categoryId) => {
      setBudgets((prev) => {
        const monthObj = { ...(prev[monthKey] || {}) };
        delete monthObj[categoryId];
        return { ...prev, [monthKey]: monthObj };
      });
      addToast('Category limit removed', 'info');
    },
    [addToast]
  );

  const copyPreviousMonthBudgets = useCallback(
    (monthKey) => {
      const prevKey = getPreviousMonthKey(monthKey);
      const prevBudgets = budgets[prevKey];
      if (!prevBudgets || Object.keys(prevBudgets).length === 0) {
        addToast('No budgets found in previous month to copy.', 'error');
        return;
      }
      setBudgets((prev) => ({
        ...prev,
        [monthKey]: { ...prevBudgets },
      }));
      addToast(`Copied budgets from ${prevKey}`);
    },
    [budgets, addToast]
  );

  // Profile & Demo Data Management
  const updateUserProfile = useCallback(
    (updates) => {
      setUser((prev) => ({ ...prev, ...updates }));
      if (updates.monthlyAllowance !== undefined) {
        const targetMonth = selectedMonth === 'all' ? '2026-12' : selectedMonth;
        const safeAllowance = Math.max(0, Number(updates.monthlyAllowance) || 0);
        setAllowances((prev) => ({ ...prev, [targetMonth]: safeAllowance }));
      }
      addToast('Student profile & preferences saved');
    },
    [addToast, selectedMonth]
  );

  const resetToDemoData = useCallback(() => {
    setTransactions(DEFAULT_TRANSACTIONS);
    setCategories(DEFAULT_CATEGORIES);
    setBudgets(DEFAULT_BUDGETS);
    setAllowances(DEFAULT_ALLOWANCES);
    setUser(DEFAULT_USER);
    setSelectedMonth('2026-12');
    addToast('Restored student PG sample data (₹12,000 allowance)');
  }, [addToast]);

  const startFreshDemo = useCallback(() => {
    setTransactions([]);
    setAllowances({ '2026-12': 0 });
    setUser((prev) => ({ ...prev, monthlyAllowance: 0 }));
    setSelectedMonth('2026-12');
    addToast('Cleared data for fresh demonstration — enter allowance & expenses!', 'info');
  }, [addToast]);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
    addToast('All expenses cleared', 'info');
  }, [addToast]);

  const importBackupData = useCallback(
    (parsed) => {
      if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) {
        addToast('Invalid backup JSON file format.', 'error');
        return false;
      }
      setTransactions(parsed.transactions);
      setCategories(parsed.categories);
      if (parsed.budgets) setBudgets(parsed.budgets);
      if (parsed.allowances) setAllowances(parsed.allowances);
      if (parsed.user) setUser((prev) => ({ ...prev, ...parsed.user }));
      addToast('Backup restored successfully');
      return true;
    },
    [addToast]
  );

  // Derived lookups & financial summaries
  const categoryMap = useMemo(() => {
    const map = {};
    categories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  const availableMonths = useMemo(() => {
    const set = new Set(['2026-12', '2026-11', '2026-10', '2026-09', '2026-08', '2026-07']);
    transactions.forEach((tx) => {
      const m = getMonthKey(tx.date);
      if (m) set.add(m);
    });
    Object.keys(budgets).forEach((m) => set.add(m));
    Object.keys(allowances).forEach((m) => set.add(m));
    return Array.from(set).sort().reverse();
  }, [transactions, budgets, allowances]);

  const getAllowanceForMonth = useCallback(
    (monthKey) => {
      if (allowances[monthKey] !== undefined) {
        return Number(allowances[monthKey]) || 0;
      }
      return Number(user.monthlyAllowance) || 0;
    },
    [allowances, user.monthlyAllowance]
  );

  // Active month (or all-time) student financial metrics & alerts
  const activeMonthStats = useMemo(() => {
    const monthTx =
      selectedMonth === 'all'
        ? transactions
        : transactions.filter((tx) => getMonthKey(tx.date) === selectedMonth);

    const extraIncome = monthTx
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);

    const expense = monthTx
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    let monthlyAllowance = 0;
    if (selectedMonth === 'all') {
      const activeKeys = new Set(Object.keys(allowances));
      transactions.forEach((t) => {
        const m = getMonthKey(t.date);
        if (m) activeKeys.add(m);
      });
      if (activeKeys.size === 0) {
        monthlyAllowance = Number(user.monthlyAllowance) || 0;
      } else {
        activeKeys.forEach((m) => {
          monthlyAllowance += getAllowanceForMonth(m);
        });
      }
    } else {
      monthlyAllowance = getAllowanceForMonth(selectedMonth);
    }

    const totalFunds = monthlyAllowance + extraIncome;
    const availableBalance = totalFunds - expense;
    const monthlySavings = Math.max(0, availableBalance);
    const savingsGoal = Number(user.savingsGoal) || 0;
    const amountRemainingToGoal = Math.max(0, savingsGoal - monthlySavings);
    const savingsGoalPct =
      savingsGoal > 0 ? Math.min(100, Math.round((monthlySavings / savingsGoal) * 100)) : 0;

    const budgetMonth = selectedMonth === 'all' ? '2026-12' : selectedMonth;
    const monthBudgets = budgets[budgetMonth] || {};
    const totalBudget = Object.values(monthBudgets).reduce((a, b) => a + Number(b || 0), 0);

    const spentByCategory = {};
    monthTx
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        spentByCategory[t.categoryId] = (spentByCategory[t.categoryId] || 0) + t.amount;
      });

    const alerts = [];
    const threshold = user.alertThreshold || 80;
    Object.entries(monthBudgets).forEach(([catId, limit]) => {
      if (!limit) return;
      const spent = spentByCategory[catId] || 0;
      const pct = Math.round((spent / limit) * 100);
      const cat = categoryMap[catId];
      if (pct >= 100) {
        alerts.push({
          id: `alert-${catId}`,
          severity: 'danger',
          categoryName: cat?.name || 'Category',
          pct,
          spent,
          limit,
          overAmount: spent - limit,
        });
      } else if (pct >= threshold) {
        alerts.push({
          id: `alert-${catId}`,
          severity: 'warning',
          categoryName: cat?.name || 'Category',
          pct,
          spent,
          limit,
          overAmount: 0,
        });
      }
    });

    return {
      transactions: monthTx,
      monthlyAllowance,
      extraIncome,
      totalFunds,
      income: totalFunds,
      expense,
      availableBalance,
      net: availableBalance,
      monthlySavings,
      savingsGoal,
      amountRemainingToGoal,
      savingsGoalPct,
      totalBudget,
      budgetUsedPct: totalBudget > 0 ? Math.round((expense / totalBudget) * 100) : 0,
      budgetRemaining: totalBudget - expense,
      spentByCategory,
      monthBudgets,
      alerts,
    };
  }, [
    transactions,
    selectedMonth,
    allowances,
    user.monthlyAllowance,
    user.savingsGoal,
    user.alertThreshold,
    budgets,
    categoryMap,
    getAllowanceForMonth,
  ]);

  const value = {
    isAuthenticated,
    user,
    allowances,
    transactions,
    categories,
    categoryMap,
    budgets,
    selectedMonth,
    setSelectedMonth,
    availableMonths,
    getAllowanceForMonth,
    activeMonthStats,
    toasts,
    addToast,
    dismissToast,
    loginUser,
    registerUser,
    loginDemo,
    logoutUser,
    updateMonthlyAllowance,
    updateSavingsGoal,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
    setCategoryBudget,
    deleteCategoryBudget,
    copyPreviousMonthBudgets,
    updateUserProfile,
    resetToDemoData,
    startFreshDemo,
    clearAllTransactions,
    importBackupData,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
