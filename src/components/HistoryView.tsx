'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, History, Search, Trash2 } from 'lucide-react';
import { formatImeiDisplay } from '@/lib/domain/imeiValidator';
import { getTierConfig } from '@/lib/domain/subscriptionTier';
import { usePhoneCheck } from './PhoneCheckContext';

export function HistoryView() {
  const { history, openReport, clearHistory, tier, setActiveView } = usePhoneCheck();
  const [query, setQuery] = useState('');
  const tierCfg = getTierConfig(tier);

  const filtered = history.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.identifier.normalized.toLowerCase().includes(q) ||
      item.device.model.toLowerCase().includes(q) ||
      item.device.brand.toLowerCase().includes(q) ||
      item.reportId.toLowerCase().includes(q)
    );
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Archiwum lokalne
          </span>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Historia sprawdzeń ({history.length}/{tierCfg.features.historyLimit})
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj IMEI, modelu..."
              className="rounded-lg border border-zinc-200 bg-white py-1.5 pr-3 pl-8 text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            />
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-all hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Wyczyść
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-10 text-center dark:border-zinc-800/80 dark:bg-zinc-900/60">
          <History className="mx-auto h-8 w-8 text-zinc-400" />
          <p className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
            Brak zapisanych raportów
          </p>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Wykonaj pierwsze sprawdzenie IMEI lub numeru seryjnego, aby pojawiło się w historii.
          </p>
          <button
            type="button"
            onClick={() => setActiveView('verify')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            Sprawdź urządzenie
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => {
            const riskBadge =
              item.carrierRisk.riskLevel === 'low'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : item.carrierRisk.riskLevel === 'medium'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300';

            return (
              <button
                key={item.reportId}
                type="button"
                onClick={() => openReport(item)}
                className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200/80 bg-white/90 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-zinc-300 sm:flex-row sm:items-center dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:hover:border-zinc-700"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.device.brand} {item.device.model}
                    </span>
                    <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase ${riskBadge}`}>
                      Ryzyko: {item.carrierRisk.riskScore}/100
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    <span>{formatImeiDisplay(item.identifier.normalized)}</span>
                    <span>·</span>
                    <span>{new Date(item.checkedAt).toLocaleString('pl-PL')}</span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <span>Otwórz raport</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
