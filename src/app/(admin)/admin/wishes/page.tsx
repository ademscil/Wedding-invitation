'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, X, ExternalLink } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { PaginationBar, EmptyState } from '@/components/ui/data-table';
import { coupleNames } from '@/lib/invitation-data';

const filters: { label: string; value: boolean | undefined }[] = [
  { label: 'Menunggu', value: false },
  { label: 'Disetujui', value: true },
  { label: 'Semua', value: undefined },
];

export default function AdminWishesPage() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<boolean | undefined>(false);
  const { data, isLoading, isError, error, refetch } =
    trpc.admin.listWishes.useQuery({
      page,
      limit: 20,
      isApproved: filter,
    });
  const moderate = trpc.admin.moderateWish.useMutation({
    onSuccess: () => {
      notify.success('Status ucapan diperbarui');
      refetch();
    },
    onError: () => notify.error('Gagal memperbarui ucapan'),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
            Administrator
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
            Moderasi ucapan
          </h1>
          <p className="mt-1 text-sm text-[#647168] tabular-nums">
            {(data?.total ?? 0).toLocaleString('id-ID')} ucapan ditemukan
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter ucapan">
          {filters.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setFilter(opt.value);
                  setPage(1);
                }}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#1d3d33] bg-[#1d3d33] text-[#fffaf0]'
                    : 'border-[#e6e6dd] bg-[#fffefa] text-[#57635b] hover:text-[#1d3d33]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-5 sm:p-6">
        {isError ? (
          <ErrorState message={error?.message} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        ) : !data || data.wishes.length === 0 ? (
          <EmptyState
            title="Tidak ada ucapan"
            description="Ucapan yang sesuai dengan filter akan tampil di sini."
          />
        ) : (
          <ul className="space-y-3">
            {data.wishes.map((wish) => (
              <li
                key={wish.id}
                className="flex flex-col gap-3 rounded-2xl border border-[#e6e6dd] bg-[#faf9f4] p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#1d3d33]">
                      {wish.guestName}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        wish.isApproved
                          ? 'bg-[#dbeadb] text-[#1f5941]'
                          : 'bg-[#fcf4e2] text-[#7c552c]'
                      }`}
                    >
                      {wish.isApproved ? 'Disetujui' : 'Menunggu'}
                    </span>
                    <Link
                      href={`/${wish.invitation.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[#647168] hover:text-[#255b4a] hover:underline"
                    >
                      {coupleNames(wish.invitation)}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                  <p className="text-sm leading-relaxed text-[#42524a]">
                    {wish.message}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  {!wish.isApproved ? (
                    <Button
                      type="button"
                      size="sm"
                      className="h-9 rounded-full bg-[#1f5941] px-4 text-xs text-white hover:bg-[#184733]"
                      onClick={() =>
                        moderate.mutate({ wishId: wish.id, isApproved: true })
                      }
                    >
                      <Check className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Setujui
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-9 rounded-full border-destructive/30 px-4 text-xs text-destructive hover:bg-destructive/10"
                      onClick={() =>
                        moderate.mutate({ wishId: wish.id, isApproved: false })
                      }
                    >
                      <X className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                      Sembunyikan
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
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
