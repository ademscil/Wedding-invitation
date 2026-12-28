'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import {
  ResponsiveTableRegion,
  PaginationBar,
  EmptyState,
} from '@/components/ui/data-table';

const TIERS = ['FREE', 'STARTER', 'PREMIUM', 'BUSINESS'] as const;

export default function AdminUsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const { data, isLoading, isError, error, refetch } =
    trpc.admin.listUsers.useQuery({ page, limit: 20, search });
  const updateTier = trpc.admin.updateUserTier.useMutation({
    onSuccess: () => {
      notify.success('Paket pengguna diperbarui');
      refetch();
    },
    onError: () => notify.error('Gagal memperbarui paket'),
  });
  const updateRole = trpc.admin.updateUserRole.useMutation({
    onSuccess: () => {
      notify.success('Peran pengguna diperbarui');
      refetch();
    },
    onError: () => notify.error('Gagal memperbarui peran'),
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
            Administrator
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
            Manajemen pengguna
          </h1>
          <p className="mt-1 text-sm text-[#647168] tabular-nums">
            {(data?.total ?? 0).toLocaleString('id-ID')} pengguna terdaftar
          </p>
        </div>

        <search className="w-full sm:w-auto">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1 sm:w-72">
              <label htmlFor="admin-user-search" className="visually-hidden">
                Cari pengguna
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647168]"
                aria-hidden="true"
              />
              <input
                id="admin-user-search"
                type="search"
                name="user-search"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="min-h-10 w-full rounded-full border border-[#d6d9ce] bg-[#fffefa] py-2 pl-10 pr-4 text-sm text-[#1d3d33] placeholder:text-[#7c887e] focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25"
                placeholder="Cari nama atau email..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <Button type="submit" className="h-10 rounded-full px-5">
              Cari
            </Button>
          </form>
        </search>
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
        ) : !data || data.users.length === 0 ? (
          <EmptyState
            title="Pengguna tidak ditemukan"
            description={
              search.trim()
                ? `Tidak ada pengguna yang cocok dengan "${search}".`
                : 'Belum ada pengguna terdaftar.'
            }
            action={
              search.trim() ? (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    setSearch('');
                    setSearchInput('');
                    setPage(1);
                  }}
                >
                  Atur ulang pencarian
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ResponsiveTableRegion
            caption="Daftar pengguna WedInvite"
            captionId="admin-users-caption"
          >
            <thead className="sticky top-0 z-10 bg-[#f8f8f3]">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#647168]">
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Nama
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Email
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5 text-right">
                  Undangan
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Paket
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Peran
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e6dd]">
              {data.users.map((user) => (
                <tr key={user.id} className="transition-colors hover:bg-[#faf9f4]">
                  <th
                    scope="row"
                    className="whitespace-nowrap px-4 py-3.5 text-left font-semibold text-[#1d3d33]"
                  >
                    {user.name || '-'}
                  </th>
                  <td className="px-4 py-3.5 text-[#57635b]">{user.email}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[#1d3d33]">
                    {user._count.invitations}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      className="min-h-9 rounded-full border border-[#d6d9ce] bg-[#fffefa] px-3 py-1 text-xs font-semibold text-[#1d3d33]"
                      aria-label={`Paket untuk ${user.name || user.email}`}
                      value={user.subscriptionTier}
                      onChange={(e) =>
                        updateTier.mutate({
                          userId: user.id,
                          tier: e.target.value as (typeof TIERS)[number],
                        })
                      }
                    >
                      {TIERS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      className="min-h-9 rounded-full border border-[#d6d9ce] bg-[#fffefa] px-3 py-1 text-xs font-semibold text-[#1d3d33]"
                      aria-label={`Peran untuk ${user.name || user.email}`}
                      value={user.role}
                      onChange={(e) =>
                        updateRole.mutate({
                          userId: user.id,
                          role: e.target.value as 'USER' | 'ADMIN',
                        })
                      }
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                </tr>
              ))}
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
