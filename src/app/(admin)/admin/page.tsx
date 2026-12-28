import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import {
  Users,
  Mail,
  MessageSquare,
  FileCheck,
  ArrowUpRight,
} from 'lucide-react';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') redirect('/dashboard');

  const [
    totalUsers,
    totalInvitations,
    publishedInvitations,
    totalWishes,
    totalGuests,
    recentUsers,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.invitation.count(),
    prisma.invitation.count({ where: { status: 'PUBLISHED' } }),
    prisma.wish.count(),
    prisma.guest.count(),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 6,
      select: {
        id: true,
        name: true,
        email: true,
        subscriptionTier: true,
        createdAt: true,
      },
    }),
  ]);

  const stats = [
    { label: 'Total Pengguna', value: totalUsers, icon: Users, href: '/admin/users' },
    { label: 'Total Undangan', value: totalInvitations, icon: Mail, href: '/admin/invitations' },
    { label: 'Undangan Aktif', value: publishedInvitations, icon: FileCheck, href: '/admin/invitations' },
    { label: 'Total Ucapan', value: totalWishes, icon: MessageSquare, href: '/admin/wishes' },
  ];

  const publishRate =
    totalInvitations > 0
      ? Math.round((publishedInvitations / totalInvitations) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
            Panel Administrator
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33] sm:text-4xl">
            Ringkasan platform
          </h1>
          <p className="mt-1 text-sm text-[#647168]">
            Pantau pengguna, undangan aktif, ucapan, dan performa WedInvite.
          </p>
        </div>
        <Link
          href="/admin/promos"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1d3d33] px-5 text-sm font-semibold text-[#fffaf0] transition-colors hover:bg-[#255b4a]"
        >
          Kelola promo
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <section
        aria-label="Statistik utama"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-5 transition-all hover:border-[#c6a66e] hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e6e6dd] bg-[#f4f6f2] text-[#255b4a] transition-colors group-hover:bg-[#1d3d33] group-hover:text-[#e4bd80]">
                <stat.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <ArrowUpRight
                className="h-4 w-4 text-[#9aa39b] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1d3d33]"
                aria-hidden="true"
              />
            </div>
            <p className="mt-4 font-display text-3xl font-medium tabular-nums tracking-[-0.02em] text-[#1d3d33]">
              {stat.value.toLocaleString('id-ID')}
            </p>
            <p className="mt-1 text-xs font-medium text-[#647168]">{stat.label}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#1d3d33]">
              Pengguna terbaru
            </h2>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#255b4a] hover:underline"
            >
              Lihat semua
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-[#e6e6dd]">
            {recentUsers.map((user) => (
              <li
                key={user.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1d3d33]">
                    {user.name || 'Tanpa Nama'}
                  </p>
                  <p className="truncate text-xs text-[#647168]">{user.email}</p>
                </div>
                <span className="shrink-0 rounded-full border border-[#e6e6dd] bg-[#f4f6f2] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#255b4a]">
                  {user.subscriptionTier}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-6">
          <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#1d3d33]">
            Kesehatan platform
          </h2>
          <p className="mt-1 text-xs text-[#647168]">
            Rasio publikasi dan kapasitas tamu terdaftar.
          </p>

          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-[#e6e6dd] pb-3">
              <dt className="text-[#647168]">Total tamu terdaftar</dt>
              <dd className="font-semibold tabular-nums text-[#1d3d33]">
                {totalGuests.toLocaleString('id-ID')}
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#e6e6dd] pb-3">
              <dt className="text-[#647168]">Undangan terbit</dt>
              <dd className="font-semibold tabular-nums text-[#1f5941]">
                {publishedInvitations.toLocaleString('id-ID')} ({publishRate}%)
              </dd>
            </div>
            <div className="flex items-center justify-between border-b border-[#e6e6dd] pb-3">
              <dt className="text-[#647168]">Draf / arsip</dt>
              <dd className="font-semibold tabular-nums text-[#1d3d33]">
                {Math.max(0, totalInvitations - publishedInvitations).toLocaleString('id-ID')}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#647168]">Total ucapan masuk</dt>
              <dd className="font-semibold tabular-nums text-[#1d3d33]">
                {totalWishes.toLocaleString('id-ID')}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
