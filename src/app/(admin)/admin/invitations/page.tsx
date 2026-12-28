'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import {
  ResponsiveTableRegion,
  PaginationBar,
  EmptyState,
} from '@/components/ui/data-table';
import { formatDate } from '@/lib/utils';
import { coupleNames } from '@/lib/invitation-data';

const statusBadge: Record<string, string> = {
  PUBLISHED: 'bg-[#dbeadb] text-[#1f5941]',
  DRAFT: 'bg-[#eeeae1] text-[#66563e]',
  ARCHIVED: 'bg-[#e8e9e4] text-[#57635b]',
};

export default function AdminInvitationsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error, refetch } =
    trpc.admin.listInvitations.useQuery({ page, limit: 20 });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
          Administrator
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          Semua undangan
        </h1>
        <p className="mt-1 text-sm text-[#647168] tabular-nums">
          {(data?.total ?? 0).toLocaleString('id-ID')} undangan dibuat
        </p>
      </div>

      <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-5 sm:p-6">
        {isError ? (
          <ErrorState message={error?.message} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : !data || data.invitations.length === 0 ? (
          <EmptyState
            title="Belum ada undangan"
            description="Undangan yang dibuat pengguna akan tampil di sini."
          />
        ) : (
          <ResponsiveTableRegion
            caption="Daftar semua undangan di WedInvite"
            captionId="admin-invitations-caption"
          >
            <thead className="sticky top-0 z-10 bg-[#f8f8f3]">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#647168]">
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Pasangan
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Pemilik
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Template
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Status
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5 text-right">
                  Tamu
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Dibuat
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5 text-right">
                  Buka
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e6dd]">
              {data.invitations.map((inv) => {
                const name = coupleNames(inv);
                return (
                  <tr key={inv.id} className="transition-colors hover:bg-[#faf9f4]">
                    <th
                      scope="row"
                      className="whitespace-nowrap px-4 py-3.5 text-left font-semibold text-[#1d3d33]"
                    >
                      {name}
                    </th>
                    <td className="px-4 py-3.5 text-xs text-[#57635b]">
                      {inv.user.name || inv.user.email}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#57635b]">
                      {inv.template?.name ?? '-'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          statusBadge[inv.status] ?? statusBadge.DRAFT
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-[#1d3d33]">
                      {inv._count.guests}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#647168]">
                      {formatDate(inv.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                        <Link
                          href={`/${inv.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Buka undangan ${name} di tab baru`}
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </ResponsiveTableRegion>
        )}

        {data && (
          <PaginationBar
            page={page}
            totalPages={data.pages}
            onPageChange={setPage}
          />
        )}
      </section>
    </div>
  );
}
