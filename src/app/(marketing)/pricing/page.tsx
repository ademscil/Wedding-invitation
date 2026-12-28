import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { PricingSection } from '@/components/marketing/pricing-section';
import { FAQ } from '@/components/marketing/faq';
import { Button } from '@/components/ui/button';
import { getPublishedFaqs } from '@/lib/marketing-content';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Paket & Harga Undangan Digital Pernikahan Mulai Rp 49.000',
  description:
    'Daftar harga paket pembuatan undangan pernikahan online digital terlengkap dan termurah. Paket Starter Rp 49rb dengan 15 foto & musik latar, tanpa biaya tersembunyi.',
  openGraph: {
    title: 'Harga Paket Undangan Pernikahan Digital - WedInvite',
    description:
      'Pilih paket undangan pernikahan digital yang sesuai. Mulai gratis hingga paket lengkap mulai Rp 49.000 sekali bayar.',
  },
};

export default async function PricingPage() {
  const faqs = await getPublishedFaqs();

  return (
    <div className="bg-[#f8f8f3] pt-20">
      <section className="relative overflow-hidden border-b border-[#e6e6dd] bg-[#faf8f1] px-6 py-16 text-center sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-full opacity-40"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 0%, #e9dcc7 0%, transparent 72%)',
          }}
        />
        <div className="relative mx-auto max-w-3xl">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#776340]">
            <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
            Harga Transparan
            <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
          </p>
          <h1 className="mt-5 font-display text-4xl font-medium tracking-[-0.035em] text-[#1d3d33] sm:text-6xl">
            Satu kali bayar untuk hari istimewa.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#57635b] sm:text-base">
            Tidak ada biaya langganan tersembunyi. Semua paket sudah mendukung
            Studio Desain kanvas maupun 14 template klasik WedInvite.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="h-11 gap-2 rounded-full px-6">
              <Link href="/register">
                Mulai Gratis
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 gap-2 rounded-full border-[#c9cec3] bg-[#fffefa] px-6"
            >
              <Link href="/templates/studio">
                <Sparkles className="h-4 w-4 text-[#987039]" aria-hidden="true" />
                Coba Studio Desain
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <PricingSection standalone />
      <FAQ items={faqs} />
    </div>
  );
}
