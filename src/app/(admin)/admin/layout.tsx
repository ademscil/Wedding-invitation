import { Wordmark } from '@/components/ui/wordmark';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { authOptions } from '@/lib/auth';
import { Providers } from '@/components/providers/TRPCProvider';
import { PageTransition } from '@/components/ui/page-transition';
import { AdminSidebarNav, AdminTopNav } from './admin-nav';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  return (
    <Providers>
      <div className="flex min-h-screen bg-[#f8f8f3] text-[#1d3d33]">
        {/* Editorial Sidebar — wide screens */}
        <aside className="hidden w-60 shrink-0 flex-col border-r border-[#e6e6dd] bg-[#fffefa] lg:flex">
          <div className="flex h-[76px] items-center border-b border-[#e6e6dd] px-5">
            <Wordmark admin className="text-lg" />
          </div>
          <AdminSidebarNav />
          <div className="border-t border-[#e6e6dd] p-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#57635b] transition-colors hover:bg-[#f0f5f2] hover:text-[#1d3d33]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Dashboard
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopNav />
          <main className="mx-auto min-w-0 w-full max-w-[1260px] flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </Providers>
  );
}
