'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/error-state';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormField } from '@/components/ui/crud-form';
import { ResponsiveTableRegion, EmptyState } from '@/components/ui/data-table';

const inputClass =
  'flex min-h-11 w-full rounded-xl border border-[#d6d9ce] bg-[#fffefa] px-3.5 py-2 text-base text-[#1d3d33] placeholder:text-[#7c887e] focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm';

type Tab = 'testimonials' | 'faqs';

export default function AdminContentPage() {
  const utils = trpc.useUtils();
  const [tab, setTab] = useState<Tab>('testimonials');

  const testimonialsQuery = trpc.content.adminListTestimonials.useQuery();
  const faqsQuery = trpc.content.adminListFaqs.useQuery();

  // Testimonial modal state
  const [tModal, setTModal] = useState(false);
  const [tEditId, setTEditId] = useState<string | null>(null);
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tQuote, setTQuote] = useState('');
  const [tRating, setTRating] = useState(5);
  const [tInitials, setTInitials] = useState('');
  const [tOrder, setTOrder] = useState(0);
  const [tActive, setTActive] = useState(true);

  // FAQ modal state
  const [fModal, setFModal] = useState(false);
  const [fEditId, setFEditId] = useState<string | null>(null);
  const [fQuestion, setFQuestion] = useState('');
  const [fAnswer, setFAnswer] = useState('');
  const [fOrder, setFOrder] = useState(0);
  const [fActive, setFActive] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: Tab;
    id: string;
    label: string;
  } | null>(null);

  const createTestimonial = trpc.content.createTestimonial.useMutation({
    onSuccess: () => {
      notify.success('Testimoni ditambahkan');
      setTModal(false);
      utils.content.adminListTestimonials.invalidate();
    },
    onError: (e) => notify.error(e.message),
  });
  const updateTestimonial = trpc.content.updateTestimonial.useMutation({
    onSuccess: () => {
      notify.success('Testimoni diperbarui');
      setTModal(false);
      utils.content.adminListTestimonials.invalidate();
    },
    onError: (e) => notify.error(e.message),
  });

  const createFaq = trpc.content.createFaq.useMutation({
    onSuccess: () => {
      notify.success('FAQ ditambahkan');
      setFModal(false);
      utils.content.adminListFaqs.invalidate();
    },
    onError: (e) => notify.error(e.message),
  });
  const updateFaq = trpc.content.updateFaq.useMutation({
    onSuccess: () => {
      notify.success('FAQ diperbarui');
      setFModal(false);
      utils.content.adminListFaqs.invalidate();
    },
    onError: (e) => notify.error(e.message),
  });

  const savingTestimonial =
    createTestimonial.isLoading || updateTestimonial.isLoading;
  const savingFaq = createFaq.isLoading || updateFaq.isLoading;

  const delTestimonial = trpc.content.deleteTestimonial.useMutation({
    onSuccess: () => {
      notify.success('Testimoni dihapus');
      setDeleteTarget(null);
      utils.content.adminListTestimonials.invalidate();
    },
    onError: (e) => notify.error(e.message),
  });

  const delFaq = trpc.content.deleteFaq.useMutation({
    onSuccess: () => {
      notify.success('FAQ dihapus');
      setDeleteTarget(null);
      utils.content.adminListFaqs.invalidate();
    },
    onError: (e) => notify.error(e.message),
  });

  const openNewTestimonial = () => {
    setTEditId(null);
    setTName('');
    setTRole('');
    setTQuote('');
    setTRating(5);
    setTInitials('');
    setTOrder(testimonialsQuery.data?.length ?? 0);
    setTActive(true);
    setTModal(true);
  };

  const openNewFaq = () => {
    setFEditId(null);
    setFQuestion('');
    setFAnswer('');
    setFOrder(faqsQuery.data?.length ?? 0);
    setFActive(true);
    setFModal(true);
  };

  const submitTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: tName,
      role: tRole,
      quote: tQuote,
      rating: tRating,
      initials: tInitials || tName.slice(0, 2).toUpperCase(),
      sortOrder: tOrder,
      isActive: tActive,
    };
    if (tEditId) {
      updateTestimonial.mutate({ id: tEditId, ...payload });
    } else {
      createTestimonial.mutate(payload);
    }
  };

  const submitFaq = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      question: fQuestion,
      answer: fAnswer,
      sortOrder: fOrder,
      isActive: fActive,
    };
    if (fEditId) {
      updateFaq.mutate({ id: fEditId, ...payload });
    } else {
      createFaq.mutate(payload);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
            Administrator
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
            Konten beranda
          </h1>
          <p className="mt-1 text-sm text-[#647168]">
            Kelola testimoni pasangan dan FAQ langsung dari database.
          </p>
        </div>

        <Button
          type="button"
          className="h-10 gap-1.5 rounded-full px-5"
          onClick={tab === 'testimonials' ? openNewTestimonial : openNewFaq}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {tab === 'testimonials' ? 'Tambah testimoni' : 'Tambah FAQ'}
        </Button>
      </div>

      <div role="tablist" aria-label="Kategori konten" className="flex gap-2">
        {(
          [
            ['testimonials', 'Testimoni'],
            ['faqs', 'FAQ'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-full border px-5 py-2 text-xs font-semibold transition-colors ${
              tab === id
                ? 'border-[#1d3d33] bg-[#1d3d33] text-[#fffaf0]'
                : 'border-[#e6e6dd] bg-[#fffefa] text-[#57635b] hover:text-[#1d3d33]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-5 sm:p-6">
        {tab === 'testimonials' ? (
          testimonialsQuery.isError ? (
            <ErrorState
              message={testimonialsQuery.error?.message}
              onRetry={() => testimonialsQuery.refetch()}
            />
          ) : testimonialsQuery.isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : !testimonialsQuery.data?.length ? (
            <EmptyState
              title="Belum ada testimoni"
              action={
                <Button
                  type="button"
                  className="rounded-full"
                  onClick={openNewTestimonial}
                >
                  Tambah testimoni pertama
                </Button>
              }
            />
          ) : (
            <ResponsiveTableRegion
              caption="Daftar testimoni pasangan"
              captionId="admin-testimonials-caption"
            >
              <thead className="sticky top-0 z-10 bg-[#f8f8f3]">
                <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#647168]">
                  <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                    Pasangan
                  </th>
                  <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                    Kutipan
                  </th>
                  <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                    Rating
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
                {testimonialsQuery.data.map((row) => (
                  <tr key={row.id} className="hover:bg-[#faf9f4]">
                    <th scope="row" className="whitespace-nowrap px-4 py-3.5 text-left font-semibold text-[#1d3d33]">
                      <div>{row.name}</div>
                      <div className="text-xs font-normal text-[#647168]">{row.role}</div>
                    </th>
                    <td className="max-w-sm truncate px-4 py-3.5 text-xs text-[#57635b]">
                      {row.quote}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-xs">{row.rating}/5</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          row.isActive
                            ? 'bg-[#dbeadb] text-[#1f5941]'
                            : 'bg-[#eeeae1] text-[#66563e]'
                        }`}
                      >
                        {row.isActive ? 'Aktif' : 'Sembunyi'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 rounded-full"
                          aria-label={`Ubah testimoni ${row.name}`}
                          onClick={() => {
                            setTEditId(row.id);
                            setTName(row.name);
                            setTRole(row.role);
                            setTQuote(row.quote);
                            setTRating(row.rating);
                            setTInitials(row.initials);
                            setTOrder(row.sortOrder);
                            setTActive(row.isActive);
                            setTModal(true);
                          }}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10"
                          aria-label={`Hapus testimoni ${row.name}`}
                          onClick={() =>
                            setDeleteTarget({
                              kind: 'testimonials',
                              id: row.id,
                              label: row.name,
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </ResponsiveTableRegion>
          )
        ) : faqsQuery.isError ? (
          <ErrorState
            message={faqsQuery.error?.message}
            onRetry={() => faqsQuery.refetch()}
          />
        ) : faqsQuery.isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : !faqsQuery.data?.length ? (
          <EmptyState
            title="Belum ada FAQ"
            action={
              <Button type="button" className="rounded-full" onClick={openNewFaq}>
                Tambah FAQ pertama
              </Button>
            }
          />
        ) : (
          <ResponsiveTableRegion
            caption="Daftar pertanyaan umum"
            captionId="admin-faqs-caption"
          >
            <thead className="sticky top-0 z-10 bg-[#f8f8f3]">
              <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#647168]">
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Urutan
                </th>
                <th scope="col" className="border-b border-[#e6e6dd] px-4 py-3.5">
                  Pertanyaan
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
              {faqsQuery.data.map((row) => (
                <tr key={row.id} className="hover:bg-[#faf9f4]">
                  <td className="px-4 py-3.5 tabular-nums text-xs text-[#647168]">
                    {row.sortOrder}
                  </td>
                  <th scope="row" className="max-w-md px-4 py-3.5 text-left font-semibold text-[#1d3d33]">
                    <div className="truncate">{row.question}</div>
                    <div className="truncate text-xs font-normal text-[#647168]">
                      {row.answer}
                    </div>
                  </th>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        row.isActive
                          ? 'bg-[#dbeadb] text-[#1f5941]'
                          : 'bg-[#eeeae1] text-[#66563e]'
                      }`}
                    >
                      {row.isActive ? 'Aktif' : 'Sembunyi'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-full"
                        aria-label={`Ubah FAQ ${row.question}`}
                        onClick={() => {
                          setFEditId(row.id);
                          setFQuestion(row.question);
                          setFAnswer(row.answer);
                          setFOrder(row.sortOrder);
                          setFActive(row.isActive);
                          setFModal(true);
                        }}
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10"
                        aria-label={`Hapus FAQ ${row.question}`}
                        onClick={() =>
                          setDeleteTarget({
                            kind: 'faqs',
                            id: row.id,
                            label: row.question,
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </ResponsiveTableRegion>
        )}
      </section>

      <ModalDialog
        open={tModal}
        onOpenChange={setTModal}
        title={tEditId ? 'Ubah testimoni' : 'Tambah testimoni'}
        footer={
          <>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => setTModal(false)}>
              Batal
            </Button>
            <Button
              type="submit"
              form="testimonial-form"
              className="rounded-full gap-1.5"
              disabled={savingTestimonial}
            >
              {savingTestimonial && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Simpan
            </Button>
          </>
        }
      >
        <form id="testimonial-form" onSubmit={submitTestimonial} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="t-name" label="Nama Pasangan" required>
              <input id="t-name" required maxLength={120} value={tName} onChange={(e) => setTName(e.target.value)} className={inputClass} />
            </FormField>
            <FormField id="t-role" label="Kota / Peran" required>
              <input id="t-role" required maxLength={120} value={tRole} onChange={(e) => setTRole(e.target.value)} className={inputClass} />
            </FormField>
            <FormField id="t-initials" label="Inisial" hint="Maks. 4 huruf.">
              <input id="t-initials" maxLength={4} value={tInitials} onChange={(e) => setTInitials(e.target.value.toUpperCase())} className={`${inputClass} uppercase`} />
            </FormField>
            <FormField id="t-rating" label="Rating (1–5)">
              <input id="t-rating" type="number" min={1} max={5} value={tRating} onChange={(e) => setTRating(Number(e.target.value))} className={inputClass} />
            </FormField>
          </div>
          <FormField id="t-quote" label="Kutipan" required>
            <textarea id="t-quote" required maxLength={600} rows={3} value={tQuote} onChange={(e) => setTQuote(e.target.value)} className={inputClass} />
          </FormField>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <FormField id="t-order" label="Urutan" className="w-28">
              <input id="t-order" type="number" min={0} value={tOrder} onChange={(e) => setTOrder(Number(e.target.value))} className={inputClass} />
            </FormField>
            <label className="mt-5 flex items-center gap-2 text-sm text-[#1d3d33]">
              <input type="checkbox" checked={tActive} onChange={(e) => setTActive(e.target.checked)} className="h-4 w-4 accent-[#1d3d33]" />
              Tampilkan di halaman publik
            </label>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={fModal}
        onOpenChange={setFModal}
        title={fEditId ? 'Ubah FAQ' : 'Tambah FAQ'}
        footer={
          <>
            <Button type="button" variant="outline" className="rounded-full" onClick={() => setFModal(false)}>
              Batal
            </Button>
            <Button
              type="submit"
              form="faq-form"
              className="rounded-full gap-1.5"
              disabled={savingFaq}
            >
              {savingFaq && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Simpan
            </Button>
          </>
        }
      >
        <form id="faq-form" onSubmit={submitFaq} className="space-y-4">
          <FormField id="f-question" label="Pertanyaan" required>
            <input id="f-question" required maxLength={300} value={fQuestion} onChange={(e) => setFQuestion(e.target.value)} className={inputClass} />
          </FormField>
          <FormField id="f-answer" label="Jawaban" required>
            <textarea id="f-answer" required maxLength={1500} rows={4} value={fAnswer} onChange={(e) => setFAnswer(e.target.value)} className={inputClass} />
          </FormField>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <FormField id="f-order" label="Urutan" className="w-28">
              <input id="f-order" type="number" min={0} value={fOrder} onChange={(e) => setFOrder(Number(e.target.value))} className={inputClass} />
            </FormField>
            <label className="mt-5 flex items-center gap-2 text-sm text-[#1d3d33]">
              <input type="checkbox" checked={fActive} onChange={(e) => setFActive(e.target.checked)} className="h-4 w-4 accent-[#1d3d33]" />
              Tampilkan di halaman publik
            </label>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus konten?"
        description={`"${deleteTarget?.label ?? ''}" akan dihapus permanen dari halaman publik.`}
        confirmLabel="Ya, hapus"
        isLoading={delTestimonial.isLoading || delFaq.isLoading}
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteTarget.kind === 'testimonials') {
            delTestimonial.mutate({ id: deleteTarget.id });
          } else {
            delFaq.mutate({ id: deleteTarget.id });
          }
        }}
      />
    </div>
  );
}
