'use client';

import {
  CreditCard,
  FileSearch,
  History,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { SubscriptionTier } from '@/lib/domain/types';
import { type ActiveView, usePhoneCheck } from './PhoneCheckContext';

const NAV_ITEMS: Array<{ id: ActiveView; label: string; icon: typeof ShieldCheck }> = [
  { id: 'verify', label: 'Weryfikacja', icon: ShieldCheck },
  { id: 'report', label: 'Raport', icon: FileSearch },
  { id: 'history', label: 'Historia', icon: History },
  { id: 'plans', label: 'Plany', icon: CreditCard },
];

const TIER_PILLS: Array<{ id: SubscriptionTier; label: string }> = [
  { id: 'free', label: 'Free + Ads' },
  { id: 'plus', label: 'Plus' },
  { id: 'premium', label: 'Premium' },
];

export function HeaderBar() {
  const {
    tier,
    setTier,
    theme,
    toggleTheme,
    activeView,
    setActiveView,
    remainingToday,
    effectiveDailyLimit,
    history,
    activeReport,
  } = usePhoneCheck();

  return (
    <header className="no-print sticky top-0 z-40 border-b border-zinc-200/80 bg-zinc-50/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => setActiveView('verify')}
          className="group flex items-center gap-2.5 rounded-lg text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                PhoneCheck
              </span>
              <span className="hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-600 sm:inline-block dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                Mock Adapter
              </span>
            </div>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
              IMEI · Blokady · Ryzyko ratalne
            </p>
          </div>
        </button>

        {/* Main Navigation */}
        <nav
          aria-label="Nawigacja główna"
          className="flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-white/70 p-1 dark:border-zinc-800/80 dark:bg-zinc-900/70"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const disabled = item.id === 'report' && !activeReport;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => setActiveView(item.id)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-[0.98] ${
                  isActive
                    ? 'bg-zinc-900 text-zinc-50 shadow-xs dark:bg-zinc-100 dark:text-zinc-900'
                    : disabled
                      ? 'cursor-not-allowed text-zinc-400 opacity-50 dark:text-zinc-600'
                      : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.id === 'history' && history.length > 0 && (
                  <span className="ml-0.5 rounded bg-zinc-200 px-1 font-mono text-[10px] text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {history.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Tier Simulator + Quota + Theme */}
        <div className="flex items-center gap-2">
          <div
            title="Symulator planów (do testowania limitów, reklam i funkcji Premium)"
            className="hidden items-center gap-1 rounded-lg border border-zinc-200/80 bg-white/80 p-1 md:flex dark:border-zinc-800/80 dark:bg-zinc-900/80"
          >
            <span className="flex items-center gap-1 px-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Sparkles className="h-3 w-3 text-emerald-500" />
              Plan:
            </span>
            {TIER_PILLS.map((pill) => {
              const active = tier === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setTier(pill.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-[0.98] ${
                    active
                      ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950'
                      : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          <div className="hidden rounded-md border border-zinc-200/80 bg-white px-2.5 py-1.5 font-mono text-[11px] text-zinc-700 sm:block dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-300">
            Limit: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{remainingToday}</span>/{effectiveDailyLimit}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Przełącz na tryb jasny' : 'Przełącz na tryb ciemny'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200/80 bg-white text-zinc-700 transition-all duration-150 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-[0.98] dark:border-zinc-800/80 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
