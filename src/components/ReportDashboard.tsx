'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Info,
  Lock,
  Printer,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { POLISH_CARRIER_CHECKERS } from '@/lib/domain/carrierCheckers';
import { formatImeiDisplay } from '@/lib/domain/imeiValidator';
import { getTierConfig } from '@/lib/domain/subscriptionTier';
import type { LockStatusValue, RiskLevel } from '@/lib/domain/types';
import { AdSlotBanner } from './AdSlotBanner';
import { usePhoneCheck } from './PhoneCheckContext';

function riskStyles(level: RiskLevel) {
  switch (level) {
    case 'low':
      return {
        border: 'border-emerald-500/30',
        bg: 'bg-emerald-500/10',
        bar: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-300',
        badge: 'Niskie ryzyko',
        Icon: ShieldCheck,
      };
    case 'medium':
      return {
        border: 'border-amber-500/30',
        bg: 'bg-amber-500/10',
        bar: 'bg-amber-500',
        text: 'text-amber-700 dark:text-amber-300',
        badge: 'Średnie ryzyko',
        Icon: AlertTriangle,
      };
    case 'high':
      return {
        border: 'border-orange-500/35',
        bg: 'bg-orange-500/10',
        bar: 'bg-orange-500',
        text: 'text-orange-700 dark:text-orange-300',
        badge: 'Wysokie ryzyko',
        Icon: ShieldAlert,
      };
    case 'critical':
      return {
        border: 'border-rose-500/40',
        bg: 'bg-rose-500/10',
        bar: 'bg-rose-500',
        text: 'text-rose-700 dark:text-rose-300',
        badge: 'Krytyczne ryzyko',
        Icon: AlertOctagon,
      };
  }
}

function lockBadgeClass(status: LockStatusValue) {
  if (status === 'clean' || status === 'unlocked' || status === 'off') {
    return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  }
  if (status === 'unknown') {
    return 'border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400';
  }
  return 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300';
}

export function ReportDashboard() {
  const { activeReport, batchResults, tier, setTier, setActiveView, openReport } = usePhoneCheck();
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [copiedImei, setCopiedImei] = useState(false);

  const handleCopyImei = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedImei(true);
      setTimeout(() => setCopiedImei(false), 2000);
    } catch {
      // Ignore clipboard errors in restricted contexts
    }
  };

  if (!activeReport) {
    return (
      <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-10 text-center dark:border-zinc-800/80 dark:bg-zinc-900/60">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Brak aktywnego raportu. Wpisz numer IMEI lub wybierz scenariusz testowy w zakładce Weryfikacja.
        </p>
        <button
          type="button"
          onClick={() => setActiveView('verify')}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          Przejdź do weryfikacji
        </button>
      </div>
    );
  }

  const tierCfg = getTierConfig(tier);
  const style = riskStyles(activeReport.overallVerdict.level);
  const VerdictIcon = style.Icon;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeReport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeReport.reportId}-${activeReport.identifier.normalized}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleCheck = (id: string) => {
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveView('verify')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-all hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Nowe sprawdzenie
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {tierCfg.features.exportJsonPdf ? (
            <>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 transition-all hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" />
                Eksport JSON
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <Printer className="h-3.5 w-3.5" />
                Drukuj / Zapisz PDF
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setTier('premium')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 transition-all hover:bg-amber-500/20 dark:text-amber-300"
            >
              <Lock className="h-3.5 w-3.5" />
              Eksport JSON / PDF (Odblokuj w Premium)
            </button>
          )}
        </div>
      </div>

      {/* Batch Results Switcher if came from Batch */}
      {batchResults && batchResults.length > 1 && (
        <div className="no-print rounded-xl border border-zinc-200/80 bg-white/80 p-3 dark:border-zinc-800/80 dark:bg-zinc-900/60">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Wyniki Batch ({batchResults.length} pozycji)
          </div>
          <div className="flex flex-wrap gap-2">
            {batchResults.map((item) => (
              <button
                key={item.input}
                type="button"
                disabled={!item.ok || !item.report}
                onClick={() => item.report && openReport(item.report)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-all ${
                  item.report?.reportId === activeReport.reportId
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : item.ok
                      ? 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300'
                      : 'cursor-not-allowed border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                }`}
              >
                {item.input} {!item.ok && '· Błąd'}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Verdict & Risk Score Banner */}
      <section className={`rounded-2xl border p-6 ${style.border} ${style.bg}`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider ${style.border} ${style.text}`}>
                <VerdictIcon className="h-3.5 w-3.5" />
                {style.badge}
              </span>
              <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                {activeReport.reportId} · {new Date(activeReport.checkedAt).toLocaleString('pl-PL')}
              </span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              {activeReport.overallVerdict.title}
            </h1>
            <p className="max-w-prose text-sm text-zinc-700 dark:text-zinc-300">
              {activeReport.overallVerdict.summary}
            </p>
          </div>

          {/* Animated Risk Meter */}
          <div className="w-full shrink-0 rounded-xl border border-zinc-200/80 bg-white/90 p-4 lg:w-72 dark:border-zinc-800/80 dark:bg-zinc-950/80">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Wskaźnik ryzyka
              </span>
              <span className="font-mono text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                {activeReport.carrierRisk.riskScore}
                <span className="text-xs font-normal text-zinc-500">/100</span>
              </span>
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${activeReport.carrierRisk.riskScore}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                className={`h-full ${style.bar}`}
              />
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
              <span>0 · Bezpieczny</span>
              <span>50 · Ostrożnie</span>
              <span>100 · Krytyczny</span>
            </div>
          </div>
        </div>
      </section>

      {/* Provenance Notice */}
      <div className="flex items-start gap-2.5 rounded-xl border border-zinc-200/80 bg-white/80 px-4 py-3 text-xs text-zinc-700 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:text-zinc-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
        <span>{activeReport.limitationsNotice}</span>
      </div>

      {/* Main Bento Grid: Device Metadata + Lock Statuses */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Device Identity Card */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 lg:col-span-4 dark:border-zinc-800/80 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Identyfikacja urządzenia
            </span>
            <Smartphone className="h-4 w-4 text-emerald-500" />
          </div>

          <div className="mt-3">
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {activeReport.device.brand} {activeReport.device.model}
            </div>
            <div className="mt-0.5 font-mono text-xs text-zinc-600 dark:text-zinc-400">
              {activeReport.device.modelCode}
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-zinc-200/80 pt-4 text-xs dark:border-zinc-800/80">
            <div className="flex justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Identyfikator</dt>
              <dd className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                {formatImeiDisplay(activeReport.identifier.normalized)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Walidacja Luhn</dt>
              <dd className="font-mono font-medium text-emerald-600 dark:text-emerald-400">
                {activeReport.identifier.luhnValid === true
                  ? 'OK (Dane pewne)'
                  : activeReport.identifier.type === 'serial'
                    ? 'Serial Number'
                    : 'N/A'}
              </dd>
            </div>
            {activeReport.identifier.tac && (
              <div className="flex justify-between gap-2">
                <dt className="text-zinc-500 dark:text-zinc-400">Kod TAC</dt>
                <dd className="font-mono text-zinc-900 dark:text-zinc-100">
                  {activeReport.identifier.tac}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Pamięć / Kolor</dt>
              <dd className="text-zinc-900 dark:text-zinc-100">
                {activeReport.device.storage} · {activeReport.device.color}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-zinc-500 dark:text-zinc-400">Gwarancja (orient.)</dt>
              <dd className="text-zinc-900 dark:text-zinc-100">
                {activeReport.device.warrantyStatus === 'active'
                  ? 'Aktywna'
                  : activeReport.device.warrantyStatus === 'expired'
                    ? 'Wygasła'
                    : 'Nieznana'}
              </dd>
            </div>
          </dl>
        </div>

        {/* Locks Bento Grid */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 lg:col-span-8 dark:border-zinc-800/80 dark:bg-zinc-900/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Status blokad i zabezpieczeń
              </span>
              <h2 className="mt-0.5 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                SIM-lock, iCloud / FMI, MDM, FRP oraz Blacklist GSMA
              </h2>
            </div>
            {!tierCfg.features.fullLockDetails && (
              <button
                type="button"
                onClick={() => setTier('plus')}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-500"
              >
                <Sparkles className="h-3 w-3" />
                Odblokuj wszystkie w Plus
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {activeReport.locks.map((lock) => (
              <div
                key={lock.id}
                className="flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3.5 dark:border-zinc-800/80 dark:bg-zinc-950/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {lock.label}
                  </span>
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase ${lockBadgeClass(
                      lock.status
                    )}`}
                  >
                    {lock.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="mt-2 text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {lock.summary}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {lock.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Carrier & Installment Risk + Second-Hand Buyer Checklist */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 lg:col-span-6 dark:border-zinc-800/80 dark:bg-zinc-900/70">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Operator i ryzyko ratalne („Wzięta umowa”)
            </span>
            <span className="rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] uppercase text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
              {activeReport.carrierRisk.provenance === 'estimated' ? 'Estymacja ryzyka' : 'API'}
            </span>
          </div>

          <h2 className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {activeReport.carrierRisk.headline}
          </h2>

          <div className="mt-3 grid gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 text-xs sm:grid-cols-2 dark:border-zinc-800/80 dark:bg-zinc-950/60">
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Operator / dystrybucja:</span>
              <div className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                {activeReport.carrierRisk.originalCarrier}
              </div>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Rynek pochodzenia:</span>
              <div className="mt-0.5 font-medium text-zinc-900 dark:text-zinc-100">
                {activeReport.carrierRisk.countryMarket}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Jak działa blokada ratalna / non-payment?
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              {activeReport.carrierRisk.mechanismNotes.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-4 rounded-lg border border-zinc-200/80 bg-zinc-100/60 p-3 text-[11px] leading-relaxed text-zinc-600 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400">
            <strong>Ograniczenia danych:</strong> {activeReport.carrierRisk.dataLimitations}
          </p>

          {/* Official Free Polish Carrier Checkers */}
          <div className="no-print mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Sprawdź za darmo u polskiego operatora
              </span>
              <button
                type="button"
                onClick={() => handleCopyImei(activeReport.identifier.normalized)}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-800 transition-all hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {copiedImei ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" />
                    Skopiowano IMEI
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Kopiuj {activeReport.identifier.normalized}
                  </>
                )}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-400">
              Skopiuj numer i wklej go w oficjalnym formularzu sieci (w Dual SIM sprawdź zarówno IMEI 1, jak i IMEI 2):
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {POLISH_CARRIER_CHECKERS.map((carrier) => (
                <a
                  key={carrier.id}
                  href={carrier.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-2 rounded-lg border border-zinc-200/80 bg-white/90 p-2.5 text-left transition-all hover:border-emerald-500/40 dark:border-zinc-800 dark:bg-zinc-950/70 dark:hover:border-emerald-500/40"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      <span>{carrier.name}</span>
                      <span className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[9px] font-normal uppercase text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        {carrier.resultType === 'instant' ? 'Od razu' : 'E-mail'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] leading-snug text-zinc-600 dark:text-zinc-400">
                      {carrier.note}
                    </p>
                  </div>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400 transition-colors group-hover:text-emerald-500" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Buyer Checklist */}
        <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-5 lg:col-span-6 dark:border-zinc-800/80 dark:bg-zinc-900/70">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Lista kontrolna kupującego
          </span>
          <h2 className="mt-1.5 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Na co uważać przed zakupem z drugiej ręki
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
            Odznacz punkty podczas spotkania ze sprzedającym, aby zminimalizować ryzyko.
          </p>

          <div className="mt-4 space-y-2.5">
            {activeReport.buyerChecklist.map((item) => {
              const checked = Boolean(checkedItems[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all duration-150 ${
                    checked
                      ? 'border-emerald-500/30 bg-emerald-500/5 opacity-80'
                      : 'border-zinc-200/80 bg-zinc-50/70 hover:border-zinc-300 dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:hover:border-zinc-700'
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      checked ? 'text-emerald-500' : 'text-zinc-400 dark:text-zinc-600'
                    }`}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          checked
                            ? 'text-zinc-500 line-through dark:text-zinc-400'
                            : 'text-zinc-900 dark:text-zinc-100'
                        }`}
                      >
                        {item.title}
                      </span>
                      {item.priority === 'critical' && (
                        <span className="rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-rose-600 dark:text-rose-400">
                          Kluczowe
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <AdSlotBanner />
    </motion.div>
  );
}
