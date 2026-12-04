'use client';

import { MotionConfig } from 'framer-motion';
import { HeaderBar } from '@/components/HeaderBar';
import { HistoryView } from '@/components/HistoryView';
import { ImeiTerminal } from '@/components/ImeiTerminal';
import { PhoneCheckProvider, usePhoneCheck } from '@/components/PhoneCheckContext';
import { PlansAndFaqView } from '@/components/PlansAndFaqView';
import { ReportDashboard } from '@/components/ReportDashboard';

function PhoneCheckWorkspace() {
  const { activeView } = usePhoneCheck();

  return (
    <div className="bg-arch-grid min-h-screen">
      <HeaderBar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {activeView === 'verify' && <ImeiTerminal />}
        {activeView === 'report' && <ReportDashboard />}
        {activeView === 'history' && <HistoryView />}
        {activeView === 'plans' && <PlansAndFaqView />}
      </main>
      <footer className="no-print border-t border-zinc-200/80 py-6 text-center text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
        PhoneCheck · Architektura weryfikacji IMEI & ryzyka ratalnego · Tryb Demo / Mock Adapter
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <MotionConfig reducedMotion="user">
      <PhoneCheckProvider>
        <PhoneCheckWorkspace />
      </PhoneCheckProvider>
    </MotionConfig>
  );
}
