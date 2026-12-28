'use client';

import { useState } from 'react';
import { Plus, Trash2, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { notify } from '@/lib/notify';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { Button } from '@/components/ui/button';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormField, SelectField } from '@/components/ui/crud-form';
import { ResponsiveTableRegion, EmptyState } from '@/components/ui/data-table';
import { formatCurrency, formatDate } from '@/lib/utils';

const PLANS = ['STARTER', 'PREMIUM', 'BUSINESS'] as const;
type Plan = (typeof PLANS)[number];

const fieldClass =
  'flex min-h-11 w-full rounded-xl border border-[#d6d9ce] bg-[#fffefa] px-3.5 py-2 text-base text-[#1d3d33] placeholder:text-[#7c887e] focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm';

function todayPlus(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export default function AdminPromosPage() {
  const utils = trpc.useUtils();
  const { data: promos, isLoading, isError, error, refetch } =
    trpc.admin.listPromos.useQuery();

  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    code: string;
  } | null>(null);

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>(
    'PERCENTAGE'
  );
  const [discountValue, setDiscountValue] = useState('10');
  const [maxUses, setMaxUses] = useState('');
  const [validFrom, setValidFrom] = useState(todayPlus(0));
  const [validUntil, setValidUntil] = useState(todayPlus(30));
  const [plans, setPlans] = useState<Plan[]>([]);

  const refresh = () => utils.admin.listPromos.invalidate();

  const create = trpc.admin.createPromo.useMutation({
    onSuccess: () => {
      notify.success('Kode promo berhasil dibuat');
      setCode('');
      setMaxUses('');
      setPlans([]);
      setCreateOpen(false);
      refresh();
    },
    onError: (err) => notify.error(err.message),
  });

  const update = trpc.admin.updatePromo.useMutation({
    onSuccess: () => {
      notify.success('Status promo diperbarui');
      refresh();
    },
    onError: (err) => notify.error(err.message),
  });

  const remove = trpc.admin.deletePromo.useMutation({
    onSuccess: () => {
      notify.success('Kode promo dihapus');
      setDeleteTarget(null);
      refresh();
    },
    onError: (err) => notify.error(err.message),
  });

  const togglePlan = (plan: Plan) =>
    setPlans((current) =>
      current.includes(plan)
        ? current.filter((entry) => entry !== plan)
        : [...current, plan]
    );

  const submitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    create.mutate({
      code: code.trim().toUpperCase(),
      discountType,
      discountValue: Number(discountValue),
      maxUses: maxUses.trim() === '' ? null : Number(maxUses),
      validFrom,
      validUntil: `${validUntil}T23:59:59.999Z`,
      applicablePlans: plans,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
            Administrator
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
            Kode promo
          </h1>
          <p className="mt-1 text-sm text-[#647168] tabular-nums">
            {promos?.length ?? 0} kode terdaftar
          </p>
        </div>

        <Button
          type="button"
          className="h-10 rounded-full px-5 gap-1.5"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Buat kode promo
        </Button>
      </div>

      <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-5 sm:p-6">
        {isError ? (
          <ErrorState message={error?.message} onRetry={() => refetch()} />
        ) : isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : !promos || promos.length === 0 ? (
          <EmptyState
            title="Belum ada kode promo"
            description="Buat kode promo untuk memberikan potongan harga bagi pasangan."
            action={
              <Button
                type="button"
                className="rounded-full"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Buat kode pertama
              </Button>
            }
          />
        ) : (
          <ResponsiveTableRegion
            caption="Daftar kode promo WedInvite"
            captionId="admin-promos-caption"
          >
            <thead className="sticky top-0 z-10 bg-[#f8f8f3]">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#647168]">
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Kode
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Diskon
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Dipakai
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Berlaku Sampai
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Paket
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Status
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6e6dd]">
              {promos.map((promo) => {
                const applicable = (() => {
                  try {
                    const parsed: unknown = JSON.parse(promo.applicablePlans);
                    return Array.isArray(parsed) && parsed.length > 0
                      ? parsed.join(', ')
                      : 'Semua';
                  } catch {
                    return 'Semua';
                  }
                })();

                return (
                  <tr key={promo.id} className="transition-colors hover:bg-[#faf9f4]">
                    <th
                      scope="row"
                      className="whitespace-nowrap px-4 py-3.5 text-left font-mono font-semibold text-[#1d3d33]"
                    >
                      {promo.code}
                    </th>
                    <td className="px-4 py-3.5 tabular-nums text-[#1d3d33]">
                      {promo.discountType === 'PERCENTAGE'
                        ? `${promo.discountValue}%`
                        : formatCurrency(promo.discountValue)}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-[#57635b]">
                      {promo.currentUses}
                      {promo.maxUses !== null ? ` / ${promo.maxUses}` : ''}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#647168]">
                      {formatDate(promo.validUntil)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#57635b]">
                      {applicable}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          promo.isActive
                            ? 'bg-[#dbeadb] text-[#1f5941]'
                            : 'bg-[#eeeae1] text-[#66563e]'
                        }`}
                      >
                        {promo.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() =>
                            update.mutate({
                              id: promo.id,
                              isActive: !promo.isActive,
                            })
                          }
                        >
                          {promo.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                        </Button>
                        {promo.currentUses === 0 && (
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10"
                            onClick={() =>
                              setDeleteTarget({ id: promo.id, code: promo.code })
                            }
                            aria-label={`Hapus kode ${promo.code}`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </ResponsiveTableRegion>
        )}
      </section>

      {/* Standardized Native <dialog> CRUD Modal */}
      <ModalDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Buat kode promo baru"
        description="Atur besaran potongan harga, masa berlaku, dan paket yang memenuhi syarat."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setCreateOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              form="create-promo-form"
              className="rounded-full gap-1.5"
              disabled={code.trim() === '' || create.isLoading}
            >
              {create.isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              Simpan kode
            </Button>
          </>
        }
      >
        <form id="create-promo-form" onSubmit={submitCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="promo-code" label="Kode Promo" required>
              <input
                id="promo-code"
                type="text"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="NIKAH2026"
                maxLength={40}
                className={`${fieldClass} uppercase font-mono`}
              />
            </FormField>

            <SelectField
              id="promo-type"
              label="Jenis Diskon"
              value={discountType}
              onChange={(e) =>
                setDiscountType(e.target.value as 'PERCENTAGE' | 'FIXED')
              }
            >
              <option value="PERCENTAGE">Persentase (%)</option>
              <option value="FIXED">Nominal (Rp)</option>
            </SelectField>

            <FormField
              id="promo-value"
              label={discountType === 'PERCENTAGE' ? 'Diskon (%)' : 'Diskon (Rp)'}
              required
            >
              <input
                id="promo-value"
                type="number"
                min={1}
                max={discountType === 'PERCENTAGE' ? 100 : undefined}
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className={fieldClass}
              />
            </FormField>

            <FormField
              id="promo-max"
              label="Batas Pemakaian"
              hint="Kosongkan untuk tanpa batas."
            >
              <input
                id="promo-max"
                type="number"
                min={1}
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="Tanpa batas"
                className={fieldClass}
              />
            </FormField>

            <FormField id="promo-from" label="Berlaku Dari" required>
              <input
                id="promo-from"
                type="date"
                required
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className={fieldClass}
              />
            </FormField>

            <FormField id="promo-until" label="Berlaku Sampai" required>
              <input
                id="promo-until"
                type="date"
                required
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className={fieldClass}
              />
            </FormField>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-[#1d3d33]">
              Berlaku untuk paket
            </legend>
            <p className="text-xs text-[#647168]">
              Biarkan kosong agar berlaku untuk semua paket berbayar.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {PLANS.map((plan) => {
                const selected = plans.includes(plan);
                return (
                  <button
                    key={plan}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => togglePlan(plan)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-[#1d3d33] bg-[#1d3d33] text-[#fffaf0]'
                        : 'border-[#d6d9ce] bg-[#f8f8f3] text-[#57635b] hover:text-[#1d3d33]'
                    }`}
                  >
                    {plan}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus kode promo?"
        description={`Kode ${deleteTarget?.code ?? ''} akan dihapus permanen dan tidak bisa digunakan lagi.`}
        confirmLabel="Ya, hapus"
        isLoading={remove.isLoading}
        onConfirm={() => {
          if (deleteTarget) remove.mutate({ id: deleteTarget.id });
        }}
      />
    </div>
  );
}
