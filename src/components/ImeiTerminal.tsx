'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Database,
  Layers,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { formatImeiDisplay, validateIdentifier } from '@/lib/domain/imeiValidator';
import { DEMO_PRESETS } from '@/lib/providers/mockProvider';
import { AdSlotBanner } from './AdSlotBanner';
import { usePhoneCheck } from './PhoneCheckContext';
import { ScanningOverlay } from './ScanningOverlay';

export function ImeiTerminal() {
  const {
    tier,
    setTier,
    setActiveView,
    isScanning,
    scanError,
    setScanError,
    runSingleCheck,
    runBatchCheck,
    remainingToday,
  } = usePhoneCheck();

  const [mode, setMode] = useState<'single' | 'batch'>('single');
  const [input, setInput] = useState('');
  const [batchInput, setBatchInput] = useState(
    '356789012345672\n353912098765430\n358821044556675'
  );

  const liveValidation = useMemo(() => validateIdentifier(input), [input]);
  const isPremium = tier === 'premium';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) return;
    if (mode === 'single') {
      await runSingleCheck(input);
    } else {
      const lines = batchInput
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      await runBatchCheck(lines);
    }
  };

  const handlePresetClick = async (imei: string) => {
    setMode('single');
    setInput(imei);
    setScanError(null);
    await runSingleCheck(imei);
  };

  return (
    <div className="space-y-8">
      {/* Asymmetric Hero Split */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Left Anchor: Verification Terminal */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-zinc-200/80 bg-white/90 p-6 shadow-xs backdrop-blur-sm sm:p-7 dark:border-zinc-800/80 dark:bg-zinc-900/75">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Luhn + TAC + Carrier Risk Engine
              </span>

              {/* Single vs Batch Toggle */}
              <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-100/80 p-0.5 dark:border-zinc-800 dark:bg-zinc-950/70">
                <button
                  type="button"
                  onClick={() => {
                    setMode('single');
                    setScanError(null);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
                    mode === 'single'
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  Pojedynczy IMEI
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('batch');
                    setScanError(null);
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-all duration-150 ${
                    mode === 'batch'
                      ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  <Layers className="h-3 w-3" />
                  Batch
                  {!isPremium && <Lock className="h-3 w-3 text-amber-500" />}
                </button>
              </div>
            </div>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
              Sprawdź telefon przed zakupem z drugiej ręki.
            </h1>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              Zweryfikuj blokady <span className="font-medium text-zinc-900 dark:text-zinc-100">SIM-lock, iCloud / Find My, MDM, Google FRP, Blacklist GSMA</span> oraz oszacuj ryzyko{' '}
              <span className="font-medium text-zinc-900 dark:text-zinc-100">blokady ratalnej przez operatora</span>.
            </p>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              {mode === 'single' ? (
                <div>
                  <label htmlFor="imei-input" className="sr-only">
                    Numer IMEI lub numer seryjny
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                      <input
                        id="imei-input"
                        type="text"
                        value={input}
                        onChange={(e) => {
                          setInput(e.target.value);
                          if (scanError) setScanError(null);
                        }}
                        placeholder="Wpisz 15-cyfrowy IMEI (*#06#) lub Serial Number..."
                        autoComplete="off"
                        spellCheck={false}
                        className="w-full rounded-xl border border-zinc-300 bg-zinc-50 py-3 pr-4 pl-10 font-mono text-sm text-zinc-900 placeholder:font-sans placeholder:text-zinc-500 transition-colors focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-emerald-500 dark:focus:bg-zinc-950"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isScanning || !input.trim()}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span>Sprawdź urządzenie</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Live Luhn & Format Feedback */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      {!input.trim() ? (
                        <span className="text-zinc-600 dark:text-zinc-400">
                          {liveValidation.hint}
                        </span>
                      ) : liveValidation.isValid ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {liveValidation.hint}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {liveValidation.hint}
                        </span>
                      )}
                    </div>
                    {liveValidation.type === 'imei' && (
                      <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatImeiDisplay(liveValidation.normalized)}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {!isPremium && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                      <span>
                        Tryb <strong>Batch Check (do 10 IMEI)</strong> wymaga planu Premium. Przełącz plan w symulatorze, aby przetestować.
                      </span>
                      <button
                        type="button"
                        onClick={() => setTier('premium')}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1 font-medium text-zinc-950 transition-all hover:bg-amber-400"
                      >
                        <Sparkles className="h-3 w-3" />
                        Aktywuj Premium (Demo)
                      </button>
                    </div>
                  )}
                  <textarea
                    rows={4}
                    value={batchInput}
                    onChange={(e) => setBatchInput(e.target.value)}
                    placeholder="Wklej do 10 numerów IMEI lub SN (każdy w nowej linii)..."
                    className="w-full rounded-xl border border-zinc-300 bg-zinc-50 p-3 font-mono text-xs text-zinc-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">
                      Wpisz po jednym numerze w linii (maks. 10 w Premium).
                    </span>
                    <button
                      type="submit"
                      disabled={isScanning || !isPremium}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition-all duration-150 hover:bg-emerald-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      Sprawdź paczkę IMEI
                    </button>
                  </div>
                </div>
              )}

              {scanError && (
                <div
                  role="alert"
                  className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
                >
                  <span>{scanError}</span>
                  {remainingToday === 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveView('plans')}
                      className="shrink-0 rounded-md bg-rose-600 px-2.5 py-1 font-medium text-white hover:bg-rose-500"
                    >
                      Zobacz plany
                    </button>
                  )}
                </div>
              )}
            </form>

            {/* Scanning Overlay */}
            <AnimatePresence>{isScanning && <div className="mt-5"><ScanningOverlay /></div>}</AnimatePresence>

            {/* Quick Demo Presets */}
            <div className="mt-6 border-t border-zinc-200/80 pt-5 dark:border-zinc-800/80">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Szybkie scenariusze testowe (Mock Adapter)
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Kliknij, aby wygenerować raport
                </span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {DEMO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isScanning}
                    onClick={() => handlePresetClick(preset.imei)}
                    className="group flex flex-col items-start rounded-xl border border-zinc-200/80 bg-zinc-50/80 p-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-zinc-100/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 active:scale-[0.98] dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/60"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {preset.label}
                      </span>
                      <span className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                        {preset.badge}
                      </span>
                    </div>
                    <span className="mt-1 font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                      {preset.imei}
                    </span>
                    <span className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                      {preset.shortDesc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Provenance & Risk Engine Architecture */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="flex-1 rounded-2xl border border-zinc-200/80 bg-white/80 p-6 dark:border-zinc-800/80 dark:bg-zinc-900/60">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Transparentność źródeł danych
            </span>
            <h2 className="mt-2 text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Oddzielamy fakty matematyczne od estymacji ryzyka
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              W przeciwieństwie do serwisów obiecujących „magiczny” wgląd w prywatne raty bankowe, PhoneCheck jawnie oznacza pochodzenie każdej informacji w raporcie:
            </p>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-start gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/60">
                <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    1. Dane pewne lokalnie (Algorytm Luhn & TAC)
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                    Poprawność cyfry kontrolnej IMEI, struktura 8-cyfrowego kodu TAC oraz walidacja formatu numeru seryjnego.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/60">
                <Database className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600 dark:text-zinc-300" />
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    2. Warstwa Adaptera (Demo Mock / Zewnętrzne API)
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                    Czysty interfejs <code className="font-mono">ImeiProviderAdapter</code> gotowy pod komercyjne API (GSMA, Apple FMI, Carrier Check). Domyślnie działa w trybie Demo/Mock.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-950/60">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    3. Silnik Ryzyka Ratalnego (Estymacja)
                  </div>
                  <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400">
                    Ocena ryzyka blokady za niepłacone raty („wzięta umowa”) na podstawie operatora pierwotnego, profilu MDM i statusu GSMA.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-5 dark:border-zinc-800/80 dark:bg-zinc-900/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Dlaczego blokada ratalna jest tak groźna?
                </span>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              Telefon kupiony na raty u operatora działa bez problemu w dniu zakupu z drugiej ręki. Jeśli jednak pierwotny właściciel przestanie płacić faktury, operator może zablokować IMEI po 30–90 dniach.
            </p>
          </div>
        </div>
      </section>

      {/* Discrete Ad Slot for Free Tier */}
      <AdSlotBanner />

      {/* Asymmetric Bento: Capabilities + FAQ */}
      <section className="grid gap-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.2 }}
          className="rounded-2xl border border-zinc-200/80 bg-white/80 p-6 lg:col-span-7 dark:border-zinc-800/80 dark:bg-zinc-900/60"
        >
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Zakres weryfikacji
          </span>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Co sprawdzisz w jednym raporcie PhoneCheck?
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              {
                title: 'SIM-lock & Sieć pierwotna',
                desc: 'Informacja czy urządzenie ma blokadę operatora oraz z jakiej dystrybucji pochodzi.',
              },
              {
                title: 'iCloud / Find My & Google FRP',
                desc: 'Weryfikacja blokady aktywacji konta poprzedniego właściciela przed resetem.',
              },
              {
                title: 'Blacklist GSMA / Lost-Stolen',
                desc: 'Sprawdzenie wpisów na globalnych listach urządzeń skradzionych lub zablokowanych.',
              },
              {
                title: 'Profil firmowy MDM / Leasing',
                desc: 'Wykrywanie zdalnego zarządzania (Apple Business Manager / Android Enterprise).',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-zinc-200/70 bg-zinc-50/70 p-3.5 dark:border-zinc-800/70 dark:bg-zinc-950/50"
              >
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white/80 p-6 lg:col-span-5 dark:border-zinc-800/80 dark:bg-zinc-900/60">
          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            FAQ
          </span>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Najczęstsze pytania
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            <div className="rounded-xl border border-zinc-200/70 p-3 dark:border-zinc-800/70">
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                Skąd wziąć numer IMEI telefonu?
              </div>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                Wybierz <code className="font-mono">*#06#</code> na klawiaturze połączeń lub sprawdź w Ustawieniach → Informacje o telefonie.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200/70 p-3 dark:border-zinc-800/70">
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                Czy da się w 100% sprawdzić prywatne raty bankowe?
              </div>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                Żaden publiczny portal nie ma dostępu do harmonogramu spłat w banku. Raport ocenia ryzyko na podstawie dystrybucji operatorskiej i baz blokad oraz zaleca weryfikację dowodu zakupu.
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200/70 p-3 dark:border-zinc-800/70">
              <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                Jak przetestować funkcje Plus i Premium?
              </div>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                Użyj przełącznika <strong>Plan</strong> w prawym górnym rogu ekranu, aby przełączać między Free + Ads, Plus i Premium w czasie rzeczywistym.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
