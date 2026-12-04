'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2 } from 'lucide-react';

const SCAN_STEPS = [
  'Walidacja sumy kontrolnej Luhn oraz struktury TAC',
  'Odpytanie adaptera blokad (SIM-lock, iCloud / FMI, MDM, GSMA)',
  'Analiza operatora pierwotnego i ryzyka blokady ratalnej',
  'Kompilacja raportu oraz rekomendacji dla kupującego',
];

export function ScanningOverlay() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev < SCAN_STEPS.length - 1 ? prev + 1 : prev));
    }, 280);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="rounded-xl border border-emerald-500/30 bg-white/90 p-5 shadow-sm backdrop-blur-sm dark:bg-zinc-900/90"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
          <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Trwa weryfikacja urządzenia...
          </span>
        </div>
        <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
          {Math.round(((stepIndex + 1) / SCAN_STEPS.length) * 100)}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <motion.div
          className="h-full bg-emerald-500"
          initial={{ width: '15%' }}
          animate={{ width: `${((stepIndex + 1) / SCAN_STEPS.length) * 100}%` }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        />
      </div>

      {/* Steps list */}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {SCAN_STEPS.map((label, idx) => {
          const done = idx < stepIndex;
          const active = idx === stepIndex;
          return (
            <div
              key={label}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors duration-150 ${
                done
                  ? 'border-emerald-500/20 bg-emerald-500/5 text-zinc-800 dark:text-zinc-200'
                  : active
                    ? 'border-zinc-300 bg-zinc-100 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-100'
                    : 'border-zinc-200/60 bg-transparent text-zinc-400 dark:border-zinc-800/60 dark:text-zinc-500'
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              ) : (
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    active ? 'animate-pulse bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
                  }`}
                />
              )}
              <span className="truncate">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Skeleton preview */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="h-12 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
        <div className="h-12 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
      </div>
    </motion.div>
  );
}
