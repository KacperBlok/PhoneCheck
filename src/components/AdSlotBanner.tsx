'use client';

import { useEffect, useState } from 'react';
import { Megaphone, Play, Sparkles, X } from 'lucide-react';
import { usePhoneCheck } from './PhoneCheckContext';

export function AdSlotBanner() {
  const { tier, setTier, setActiveView, unlockBonusCheck, remainingToday } = usePhoneCheck();
  const [watchingAd, setWatchingAd] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  useEffect(() => {
    if (!watchingAd || secondsLeft <= 0) return;
    const timer = setTimeout(() => {
      if (secondsLeft === 1) {
        setWatchingAd(false);
        setSecondsLeft(0);
        unlockBonusCheck();
      } else {
        setSecondsLeft((s) => s - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [watchingAd, secondsLeft, unlockBonusCheck]);

  if (tier !== 'free') return null;

  const startRewardAd = () => {
    setWatchingAd(true);
    setSecondsLeft(3);
  };

  return (
    <div className="no-print rounded-xl border border-zinc-200/80 bg-white/80 p-4 dark:border-zinc-800/80 dark:bg-zinc-900/60">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-800/80 dark:text-zinc-300">
            <Megaphone className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Miejsce reklamowe · Plan Free
              </span>
              {remainingToday === 0 && (
                <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-600 dark:text-amber-400">
                  Limit wyczerpany
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-zinc-700 dark:text-zinc-300">
              {watchingAd
                ? `Trwa symulacja reklamy partnerskiej... Odblokowanie +1 sprawdzenia za ${secondsLeft}s.`
                : 'W planie Free utrzymujemy darmowe sprawdzenia dzięki dyskretnym reklamom. Możesz odblokować +1 bonusowe sprawdzenie lub przejść na plan Plus.'}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {watchingAd ? (
            <button
              type="button"
              onClick={() => {
                setWatchingAd(false);
                setSecondsLeft(0);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-all duration-150 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
              Anuluj ({secondsLeft}s)
            </button>
          ) : (
            <button
              type="button"
              onClick={startRewardAd}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-900 transition-all duration-150 hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              <Play className="h-3.5 w-3.5 text-emerald-500" />
              Obejrzyj reklamę (+1 sprawdzenie)
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setTier('plus');
              setActiveView('plans');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition-all duration-150 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Wyłącz reklamy (Plus)
          </button>
        </div>
      </div>
    </div>
  );
}
