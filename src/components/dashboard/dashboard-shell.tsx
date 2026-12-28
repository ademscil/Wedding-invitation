'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import * as Menu from '@radix-ui/react-dropdown-menu';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Menu as MenuIcon,
  ChevronDown,
  LogOut,
  Settings,
  X,
} from 'lucide-react';
import { Wordmark } from '@/components/ui/wordmark';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import { dashboardNav } from '@/config/navigation';
import { QuotaBanner } from './quota-banner';
import './workspace.css';

function Navigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi utama"
      className={mobile ? 'wd-drawer-nav' : 'wd-nav'}
    >
      {dashboardNav
        .filter((item) => mobile || item.href !== '/dashboard/profile')
        .map(({ href, title, icon: Icon }) => {
          const active =
            pathname === href ||
            (pathname.startsWith(href + '/') && href !== '/dashboard');
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={17} strokeWidth={1.7} />
              {title}
            </Link>
          );
        })}
    </nav>
  );
}

export function DashboardShell({
  user,
  children,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const logout = () => signOut({ callbackUrl: '/login' });
  const account = (
    <div className="min-w-0 text-sm">
      <div className="truncate font-semibold">{user.name || 'Pengguna'}</div>
      <div className="truncate text-xs text-muted-foreground">{user.email}</div>
    </div>
  );
  return (
    <div className="wd-workspace">
      <header className="wd-bar">
        <div className="wd-wrap flex h-full items-center justify-between gap-3">
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              aria-label="Buka menu"
              className="-ml-2 rounded-lg p-2 lg:hidden"
            >
              <MenuIcon size={22} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-primary-900/40 backdrop-blur-sm" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-y-0 left-0 z-50 flex w-[min(320px,90vw)] flex-col gap-6 overflow-auto bg-white p-5"
              >
                <Dialog.Title className="sr-only">Menu navigasi</Dialog.Title>
                <div className="flex items-center justify-between">
                  <Wordmark />
                  <Dialog.Close aria-label="Tutup menu" className="p-2">
                    <X size={18} />
                  </Dialog.Close>
                </div>
                <Navigation mobile />
                <div className="mt-auto grid gap-5">
                  <QuotaBanner />
                  {account}
                  <button
                    className="flex items-center gap-2 text-sm"
                    onClick={logout}
                  >
                    <LogOut size={17} />
                    Keluar
                  </button>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <Link className="mr-auto lg:mr-0" href="/dashboard">
            <Wordmark className="text-xl sm:text-[26px]" />
          </Link>
          <Navigation />
          <div className="flex items-center gap-5">
            <div className="hidden sm:block">
              <QuotaBanner />
            </div>
            <Menu.Root>
              <Menu.Trigger
                className="flex items-center gap-2 rounded-full"
                aria-label="Menu akun"
              >
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user.image || undefined} alt="" />
                  <AvatarFallback className="bg-primary-100 text-xs font-bold text-primary">
                    {getInitials(user.name || 'U')}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown size={15} />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Content align="end" sideOffset={12} className="wd-menu">
                  <div className="border-b px-3 py-3">{account}</div>
                  <Menu.Item asChild>
                    <Link href="/dashboard/profile">
                      <Settings size={16} />
                      Pengaturan profil
                    </Link>
                  </Menu.Item>
                  <Menu.Item onSelect={logout}>
                    <LogOut size={16} />
                    Keluar
                  </Menu.Item>
                </Menu.Content>
              </Menu.Portal>
            </Menu.Root>
          </div>
        </div>
      </header>
      <main className="wd-wrap wd-main">{children}</main>
    </div>
  );
}
