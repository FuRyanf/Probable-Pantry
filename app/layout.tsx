import './globals.css';
import type { ReactNode } from 'react';
import { AppShellNav } from '@/components/app-shell-nav';

export const metadata = {
  title: 'Probable Pantry',
  description: 'Chat-first pantry inventory app',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),transparent_30%),linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)]">
          <header className="sticky top-0 z-20 border-b border-white/70 bg-white/75 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-600">Household pantry</div>
                <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Probable Pantry</div>
                <div className="mt-1 text-sm text-slate-500">One product surface for inventory, chat, and photo-assisted intake.</div>
              </div>
              <AppShellNav />
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-8 lg:py-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
