'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { canPerformCheck, getTierConfig } from '@/lib/domain/subscriptionTier';
import type { CheckReport, SubscriptionTier } from '@/lib/domain/types';

export type ActiveView = 'verify' | 'report' | 'history' | 'plans';

interface BatchResultItem {
  input: string;
  ok: boolean;
  report?: CheckReport;
  error?: string;
}

interface PhoneCheckContextValue {
  tier: SubscriptionTier;
  setTier: (t: SubscriptionTier) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  activeView: ActiveView;
  setActiveView: (v: ActiveView) => void;
  usedToday: number;
  bonusUnlocked: number;
  remainingToday: number;
  effectiveDailyLimit: number;
  unlockBonusCheck: () => void;
  resetUsage: () => void;
  history: CheckReport[];
  activeReport: CheckReport | null;
  batchResults: BatchResultItem[] | null;
  isScanning: boolean;
  scanError: string | null;
  setScanError: (e: string | null) => void;
  runSingleCheck: (identifier: string) => Promise<void>;
  runBatchCheck: (identifiers: string[]) => Promise<void>;
  openReport: (report: CheckReport) => void;
  clearHistory: () => void;
}

const PhoneCheckContext = createContext<PhoneCheckContextValue | null>(null);

const STORAGE_KEY = 'phonecheck_state_v1';

export function PhoneCheckProvider({ children }: { children: React.ReactNode }) {
  const [tier, setTierState] = useState<SubscriptionTier>('free');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeView, setActiveView] = useState<ActiveView>('verify');
  const [usedToday, setUsedToday] = useState(0);
  const [bonusUnlocked, setBonusUnlocked] = useState(0);
  const [history, setHistory] = useState<CheckReport[]>([]);
  const [activeReport, setActiveReport] = useState<CheckReport | null>(null);
  const [batchResults, setBatchResults] = useState<BatchResultItem[] | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state from localStorage
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as {
            tier?: SubscriptionTier;
            theme?: 'dark' | 'light';
            usedToday?: number;
            bonusUnlocked?: number;
            history?: CheckReport[];
          };
          if (parsed.tier) setTierState(parsed.tier);
          if (parsed.theme) setTheme(parsed.theme);
          if (typeof parsed.usedToday === 'number') setUsedToday(parsed.usedToday);
          if (typeof parsed.bonusUnlocked === 'number') setBonusUnlocked(parsed.bonusUnlocked);
          if (Array.isArray(parsed.history)) setHistory(parsed.history);
        }
      } catch {
        // Ignore corrupted local storage
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tier, theme, usedToday, bonusUnlocked, history })
      );
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, tier, theme, usedToday, bonusUnlocked, history]);

  const setTier = (nextTier: SubscriptionTier) => {
    setTierState(nextTier);
    setScanError(null);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const quota = canPerformCheck(tier, usedToday, bonusUnlocked);

  const unlockBonusCheck = () => {
    setBonusUnlocked((prev) => prev + 1);
    setScanError(null);
  };

  const resetUsage = () => {
    setUsedToday(0);
    setBonusUnlocked(0);
    setScanError(null);
  };

  const pushToHistory = (reports: CheckReport[]) => {
    const limit = getTierConfig(tier).features.historyLimit;
    setHistory((prev) => [...reports, ...prev].slice(0, limit));
  };

  const runSingleCheck = async (identifier: string) => {
    setScanError(null);
    setBatchResults(null);
    setIsScanning(true);

    try {
      // Minimum visual scan duration so the multi-step progress feels deliberate, not jarring
      const [res] = await Promise.all([
        fetch('/api/check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, tier, usedToday, bonusUnlocked }),
        }),
        new Promise((r) => setTimeout(r, 1150)),
      ]);

      const data = (await res.json()) as { report?: CheckReport; error?: string };
      if (!res.ok || !data.report) {
        setScanError(data.error ?? 'Nie udało się zweryfikować urządzenia.');
        return;
      }

      setUsedToday((prev) => prev + 1);
      setActiveReport(data.report);
      pushToHistory([data.report]);
      setActiveView('report');
    } catch {
      setScanError('Błąd połączenia z serwerem weryfikacji.');
    } finally {
      setIsScanning(false);
    }
  };

  const runBatchCheck = async (identifiers: string[]) => {
    setScanError(null);
    setIsScanning(true);

    try {
      const [res] = await Promise.all([
        fetch('/api/check/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifiers, tier }),
        }),
        new Promise((r) => setTimeout(r, 1250)),
      ]);

      const data = (await res.json()) as { results?: BatchResultItem[]; error?: string };
      if (!res.ok || !data.results) {
        setScanError(data.error ?? 'Nie udało się wykonać sprawdzenia Batch.');
        return;
      }

      const validReports = data.results
        .filter((r): r is BatchResultItem & { report: CheckReport } => r.ok && Boolean(r.report))
        .map((r) => r.report);

      setUsedToday((prev) => prev + validReports.length);
      setBatchResults(data.results);
      if (validReports.length > 0) {
        setActiveReport(validReports[0]);
        pushToHistory(validReports);
        setActiveView('report');
      } else {
        setScanError('Żaden z podanych numerów w trybie Batch nie był poprawny.');
      }
    } catch {
      setScanError('Błąd połączenia z serwerem Batch.');
    } finally {
      setIsScanning(false);
    }
  };

  const openReport = (report: CheckReport) => {
    setActiveReport(report);
    setBatchResults(null);
    setActiveView('report');
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return (
    <PhoneCheckContext.Provider
      value={{
        tier,
        setTier,
        theme,
        toggleTheme,
        activeView,
        setActiveView,
        usedToday,
        bonusUnlocked,
        remainingToday: quota.remaining,
        effectiveDailyLimit: quota.effectiveDailyLimit,
        unlockBonusCheck,
        resetUsage,
        history,
        activeReport,
        batchResults,
        isScanning,
        scanError,
        setScanError,
        runSingleCheck,
        runBatchCheck,
        openReport,
        clearHistory,
      }}
    >
      {children}
    </PhoneCheckContext.Provider>
  );
}

export function usePhoneCheck() {
  const ctx = useContext(PhoneCheckContext);
  if (!ctx) throw new Error('usePhoneCheck must be used inside PhoneCheckProvider');
  return ctx;
}
