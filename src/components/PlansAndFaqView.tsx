'use client';

import { motion } from 'framer-motion';
import { Check, RotateCcw, Sparkles } from 'lucide-react';
import { TIER_CONFIGS } from '@/lib/domain/subscriptionTier';
import type { SubscriptionTier } from '@/lib/domain/types';
import { usePhoneCheck } from './PhoneCheckContext';

const TIER_ORDER: SubscriptionTier[] = ['free', 'plus', 'premium'];

export function PlansAndFaqView() {
  const { tier, setTier, usedToday, bonusUnlocked, remainingToday, effectiveDailyLimit, resetUsage } =
    usePhoneCheck();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="space-y-8"
    >
      {/* Header + Usage Simulator */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white/90 p-6 sm:flex-row sm:items-center dark:border-zinc-800/80 dark:bg-zinc-900/70">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Symulator subskrypcji i limitów
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Plany PhoneCheck (Free + Ads / Plus / Premium)
          </h1>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Przełączaj aktywny plan w locie, aby przetestować widoczność reklam, szczegółowe blokady, Batch Check oraz eksport.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50 p-3.5 sm:items-end dark:border-zinc-800/80 dark:bg-zinc-950/70">
          <div className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
            Zużycie dziś: <strong>{usedToday}</strong> / {effectiveDailyLimit} (pozostało{' '}
            <span className="text-emerald-600 dark:text-emerald-400">{remainingToday}</span>)
          </div>
          {bonusUnlocked > 0 && (
            <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              W tym +{bonusUnlocked} bonus z reklamy
            </div>
          )}
          <button
            type="button"
            onClick={resetUsage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 transition-all hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RotateCcw className="h-3 w-3" />
            Resetuj licznik dzienny
          </button>
        </div>
      </div>

      {/* Tiers Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        {TIER_ORDER.map((id) => {
          const cfg = TIER_CONFIGS[id];
          const isCurrent = tier === id;
          const isFeatured = id === 'plus';

          return (
            <div
              key={id}
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                isCurrent
                  ? 'border-emerald-500 bg-white shadow-sm ring-1 ring-emerald-500/20 dark:bg-zinc-900/90'
                  : isFeatured
                    ? 'border-zinc-300 bg-white/90 dark:border-zinc-700 dark:bg-zinc-900/70'
                    : 'border-zinc-200/80 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-900/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    {cfg.name}
                  </span>
                  {isCurrent ? (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Aktywny w symulatorze
                    </span>
                  ) : isFeatured ? (
                    <span className="rounded-md border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      Najpopularniejszy
                    </span>
                  ) : null}
                </div>

                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{cfg.tagline}</p>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    {cfg.priceMonthlyPln === 0 ? '0 zł' : `${cfg.priceMonthlyPln} zł`}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">/ miesiąc</span>
                </div>

                <ul className="mt-5 space-y-2.5 border-t border-zinc-200/80 pt-5 text-xs dark:border-zinc-800/80">
                  {cfg.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-zinc-700 dark:text-zinc-300">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => setTier(id)}
                className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] ${
                  isCurrent
                    ? 'cursor-default border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isCurrent ? 'Aktywny plan' : `Przełącz na ${cfg.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
