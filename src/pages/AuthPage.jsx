import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  PieChart,
  CheckCircle2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

export default function AuthPage({ defaultMode = 'login' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, loginUser, registerUser, loginDemo } = useFinance();

  const [mode, setMode] = useState(
    location.pathname === '/register' ? 'register' : defaultMode
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('aarav.sharma@student.smartspend.in');
  const [password, setPassword] = useState('Password@123');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    setMode(location.pathname === '/register' ? 'register' : 'login');
    setError('');
  }, [location.pathname]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    if (next === 'register') {
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      navigate('/register', { replace: true });
    } else {
      setEmail('aarav.sharma@student.smartspend.in');
      setPassword('Password@123');
      navigate('/login', { replace: true });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setError('Please enter both email and password.');
        return;
      }
      const res = loginUser({ email, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate('/dashboard');
    } else {
      if (!name.trim() || !email.trim() || !password) {
        setError('All fields are required to create an account.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      const res = registerUser({ name, email, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F6F8FC]">
      {/* Left Brand & Showcase Panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#0B132B] p-12 text-white lg:flex">
        {/* Ambient Glows */}
        <div className="pointer-events-none absolute -top-28 -right-28 h-96 w-96 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-600/30">
            <Sparkles size={22} />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight">SmartSpend</span>
            <p className="text-[11px] font-medium tracking-widest text-violet-300/80 uppercase">
              Student Living Budget
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-200">
            <ShieldCheck size={14} className="text-violet-400" />
            Built for College Students in PGs &amp; Rentals (₹ INR)
          </div>
          <h2 className="font-display text-4xl leading-tight font-extrabold tracking-tight">
            Manage your monthly allowance, PG rent, and student expenses effortlessly.
          </h2>
          <p className="text-base leading-relaxed text-slate-300">
            Track your parent allowance, PG rent, mess food, groceries, transportation, and college
            spending with real-time category budgets and savings goals.
          </p>

          {/* Mini Preview Cards */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Monthly Allowance</span>
                <TrendingUp size={15} className="text-emerald-400" />
              </div>
              <p className="font-display mt-2 text-2xl font-bold text-white tabular-nums">₹12,000</p>
              <p className="mt-1 text-[11px] text-emerald-300">Auto-tracked balance &amp; savings</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Student Categories</span>
                <PieChart size={15} className="text-violet-400" />
              </div>
              <p className="font-display mt-2 text-2xl font-bold text-white tabular-nums">8 Core Heads</p>
              <p className="mt-1 text-[11px] text-violet-300">PG Rent, Food, Travel &amp; more</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-6 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-violet-400" /> Instant Local Persistence
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={14} className="text-violet-400" /> CSV &amp; Print Statements
          </span>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile Brand */}
          <div className="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md">
              <Sparkles size={20} />
            </div>
            <span className="font-display text-2xl font-bold text-slate-900">SmartSpend</span>
          </div>

          <div className="card-premium rounded-3xl p-7 sm:p-9">
            {/* Tabs */}
            <div className="mb-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === 'login'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`rounded-lg py-2 text-sm font-semibold transition ${
                  mode === 'register'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-slate-900">
                {mode === 'login' ? 'Welcome back' : 'Start managing smarter'}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {mode === 'login'
                  ? 'Sign in to access your SmartSpend dashboard.'
                  : 'Create your personal SmartSpend workspace in seconds.'}
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Nair"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-10 pl-10 text-sm text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 transition focus:border-violet-500 focus:bg-white focus:ring-3 focus:ring-violet-500/15 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B132B] to-violet-700 py-3 text-sm font-semibold text-white shadow-md shadow-violet-600/20 transition hover:from-violet-700 hover:to-indigo-600 active:scale-[0.99]"
              >
                {mode === 'login' ? 'Sign In to Dashboard' : 'Create My Account'}
                <ArrowRight size={16} />
              </button>
            </form>

            {/* Demo Workspace Shortcut */}
            <div className="mt-6 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => {
                  loginDemo();
                  navigate('/dashboard');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50/70 py-2.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100/80"
              >
                <Sparkles size={14} />
                One-Click Student Demo Login (Aarav Sharma • ₹12,000 Allowance)
              </button>
              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                Demo credentials pre-filled: <span className="font-medium text-slate-600">aarav.sharma@student.smartspend.in</span> / <span className="font-medium text-slate-600">Password@123</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
