import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PhoneCheck: Weryfikacja IMEI, blokad i ryzyka ratalnego',
  description:
    'Sprawdź historię telefonu, SIM-lock, iCloud / Find My, MDM, Google FRP, Blacklist GSMA oraz ryzyko blokady ratalnej przez operatora przed zakupem z drugiej ręki.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" className={`dark ${jakarta.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 selection:bg-emerald-500/20 selection:text-emerald-600 dark:selection:text-emerald-300">
        {children}
      </body>
    </html>
  );
}
