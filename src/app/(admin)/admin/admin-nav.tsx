'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Mail,
  FileText,
  MessageSquare,
  ArrowLeft,
  Tag,
  BookOpenText,
} from 'lucide-react';
import { Wordmark } from '@/components/ui/wordmark';
import { cn } from '@/lib/utils';

export const adminNav = [
  { title: 'Ringkasan', href: '/admin', icon: LayoutDashboard },
  { title: 'Pengguna', href: '/admin/users', icon: Users },
  { title: 'Undangan', href: '/admin/invitations', icon: Mail },
  { title: 'Template', href: '/admin/templates', icon: FileText },
  { title: 'Ucapan', href: '/admin/wishes', icon: MessageSquare },
  { title: 'Promo', href: '/admin/promos', icon: Tag },
  { title: 'Konten', href: '/admin/content', icon: BookOpenText },
];

function useIsActive() {
  const pathname = usePathname();
  return (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
}

/** Vertical navigation for desktop admin layout. */
export function AdminSidebarNav() {
  const isActive = useIsActive();

  return (
    <nav aria-label="Menu admin" className="flex-1 space-y-1 p-3">
      {adminNav.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-[#1d3d33] text-[#fffaf0] shadow-sm'
                : 'text-[#57635b] hover:bg-[#f0f5f2] hover:text-[#1d3d33]'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {item.title}
          </Link>
        );
      })}
    </nav>
  );
}

/** Horizontal pill navigation for mobile/tablet screens. */
export function AdminTopNav() {
  const isActive = useIsActive();

  return (
    <header className="sticky top-0 z-30 border-b border-[#e6e6dd] bg-[#fffefa]/95 backdrop-blur-md lg:hidden">
      <div className="flex h-16 items-center justify-between gap-3 px-4">
        <Wordmark admin className="text-base" />
        <Link
          href="/dashboard"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#e6e6dd] bg-[#f8f8f3] px-3 py-1.5 text-xs font-medium text-[#1d3d33] transition-colors hover:bg-[#edf2ee]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Dashboard
        </Link>
      </div>
      <nav
        aria-label="Navigasi admin"
        className="wi-scrollbar-none flex gap-1.5 overflow-x-auto px-4 pb-3"
      >
        {adminNav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                active
                  ? 'border-[#1d3d33] bg-[#1d3d33] text-[#fffaf0]'
                  : 'border-[#e6e6dd] bg-[#f8f8f3] text-[#57635b] hover:text-[#1d3d33]'
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {item.title}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
