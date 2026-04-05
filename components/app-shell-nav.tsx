"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import { LayoutDashboard, Package2, MessageSquareText, Camera } from 'lucide-react';

const nav = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/inventory', label: 'Inventory', icon: Package2 },
  { href: '/chat', label: 'Chat', icon: MessageSquareText },
  { href: '/photos', label: 'Photos', icon: Camera },
];

export function AppShellNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap gap-2">
      {nav.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition',
              active
                ? 'border-brand/20 bg-brand text-white shadow-sm'
                : 'border-transparent bg-white/70 text-slate-600 hover:border-line hover:bg-white hover:text-ink'
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
