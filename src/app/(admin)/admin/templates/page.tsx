'use client';

import { trpc } from '@/lib/trpc/client';
import { notify } from '@/lib/notify';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { ResponsiveTableRegion, EmptyState } from '@/components/ui/data-table';
import { formatCurrency } from '@/lib/utils';

export default function AdminTemplatesPage() {
  const {
    data: templates,
    isLoading,
    isError,
    error,
    refetch,
  } = trpc.admin.listTemplates.useQuery();
  const updateTemplate = trpc.admin.updateTemplate.useMutation({
    onSuccess: () => {
      notify.success('Template diperbarui');
      refetch();
    },
    onError: () => notify.error('Gagal memperbarui template'),
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
          Administrator
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          Manajemen template
        </h1>
        <p className="mt-1 text-sm text-[#647168] tabular-nums">
          {templates?.length ?? 0} template terdaftar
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
        ) : !templates || templates.length === 0 ? (
          <EmptyState title="Belum ada template terdaftar" />
        ) : (
          <ResponsiveTableRegion
            caption="Daftar template klasik WedInvite"
            captionId="admin-templates-caption"
          >
            <thead className="sticky top-0 z-10 bg-[#f8f8f3]">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#647168]">
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Nama
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Kategori
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Komponen
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Premium
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Harga
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Aktif
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e6dd]">
              {templates.map((tpl) => (
                <tr key={tpl.id} className="transition-colors hover:bg-[#faf9f4]">
                  <th
                    scope="row"
                    className="whitespace-nowrap px-4 py-3.5 text-left font-semibold text-[#1d3d33]"
                  >
                    {tpl.name}
                  </th>
                  <td className="px-4 py-3.5">
                    <span className="rounded-full border border-[#e6e6dd] bg-[#f4f6f2] px-2.5 py-0.5 text-[11px] font-medium text-[#57635b]">
                      {tpl.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[#57635b]">
                    {tpl.componentName}
                  </td>
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      aria-label={`Tandai ${tpl.name} sebagai premium`}
                      checked={tpl.isPremium}
                      onChange={(e) =>
                        updateTemplate.mutate({
                          id: tpl.id,
                          isPremium: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#1d3d33]"
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-[#1d3d33] tabular-nums">
                    {tpl.isPremium ? formatCurrency(tpl.price ?? 0) : 'Gratis'}
                  </td>
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      aria-label={`Aktifkan ${tpl.name}`}
                      checked={tpl.isActive}
                      onChange={(e) =>
                        updateTemplate.mutate({
                          id: tpl.id,
                          isActive: e.target.checked,
                        })
                      }
                      className="h-4 w-4 accent-[#1d3d33]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </ResponsiveTableRegion>
        )}
      </section>
    </div>
  );
}
