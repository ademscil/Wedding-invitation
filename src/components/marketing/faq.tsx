'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';

const faqItems = [
  {
    question: 'Apakah WedInvite benar-benar gratis?',
    answer:
      'Ya! Paket Gratis kami memungkinkan Anda membuat 1 undangan digital dengan hingga 50 tamu. Untuk fitur lebih lengkap, Anda bisa upgrade ke paket berbayar mulai dari Rp 49.000 kapan saja.',
  },
  {
    question: 'Apa keunggulan paket Starter Rp 49.000 dibandingkan kompetitor?',
    answer:
      'Di WedInvite, paket Starter (Rp 49.000 sekali bayar) sudah langsung menyertakan 15 foto galeri prewedding, musik latar kustom, RSVP instan, amplop digital cashless, dan love story. Anda tidak perlu membayar mahal atau terjebak paket murah yang membatasi foto dan musik.',
  },
  {
    question: 'Bagaimana cara kerja fitur QR Code Check-in tamu?',
    answer:
      'Setiap tamu memiliki QR Code unik pada undangan digital mereka. Pada hari-H pernikahan, penerima tamu cukup memindai QR Code tersebut langsung dari kamera HP tanpa alat scanner khusus, lengkap dengan informasi nomor meja dan status kehadiran.',
  },
  {
    question: 'Bagaimana cara membagikan undangan ke tamu?',
    answer:
      'Setelah undangan selesai, Anda akan mendapatkan tautan unik yang bisa dibagikan melalui WhatsApp, Instagram, email, atau media sosial lainnya. Fitur WhatsApp broadcast kami memungkinkan Anda menyapa tamu dengan nama personal secara otomatis.',
  },
  {
    question: 'Apakah saya bisa mengubah desain dan data setelah dipublikasikan?',
    answer:
      'Tentu saja! Anda bisa mengedit konten, foto, dan detail acara kapan saja tanpa batas. Perubahan akan langsung terupdate secara real-time saat tamu membuka tautan undangan Anda.',
  },
  {
    question: 'Bagaimana cara kerja fitur RSVP dan Ucapan?',
    answer:
      'Tamu Anda bisa mengonfirmasi kehadiran serta mengirimkan doa restu langsung di undangan digital. Anda dapat memantau rekap data kehadiran secara real-time di dashboard untuk menghitung porsi katering dengan akurat.',
  },
  {
    question: 'Apakah amplop digital aman?',
    answer:
      'Sangat aman. Amplop digital dan fitur kado pernikahan terhubung langsung ke rekening bank atau dompet digital (e-wallet) pribadi Anda tanpa perantara pihak ketiga.',
  },
  {
    question: 'Berapa lama undangan aktif?',
    answer:
      'Masa aktif disesuaikan dengan kebutuhan Anda: 3 bulan untuk Gratis, 6 bulan untuk Starter (Rp 49rb), 12 bulan untuk Premium (Rp 99rb), dan hingga 2 tahun untuk paket Business.',
  },
  {
    question: 'Apakah undangan bisa dibuka lancar di semua perangkat HP?',
    answer:
      'Ya, seluruh template WedInvite dirancang mobile-first, sangat ringan, dan responsif untuk semua merk smartphone Android, iPhone, tablet, hingga laptop.',
  },
];

export function FAQ() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <section
      id="faq"
      className="scroll-mt-20 bg-[#fffefa] px-4 py-20 sm:px-6 lg:px-8"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#776340]">
            <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
            Tanya Jawab
            <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
          </p>
          <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33] sm:text-5xl">
            Pertanyaan yang sering ditanyakan
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#647168] sm:text-base">
            Temukan jawaban seputar pembuatan undangan digital, RSVP, dan paket
            layanan di WedInvite.
          </p>
        </div>

        <Accordion.Root type="single" collapsible className="mt-12 space-y-3">
          {faqItems.map((item, i) => (
            <Accordion.Item
              key={item.question}
              value={`item-${i}`}
              className="rounded-2xl border border-[#e6e6dd] bg-[#f8f8f3] transition-colors data-[state=open]:border-[#c6a66e]/70 data-[state=open]:bg-[#fffefa]"
            >
              <Accordion.Header>
                <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#1d3d33] transition-colors hover:text-[#255b4a] sm:px-6 sm:py-5 sm:text-base">
                  <span>{item.question}</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e6e6dd] bg-white text-[#647168] transition-colors group-data-[state=open]:border-[#255b4a] group-data-[state=open]:bg-[#255b4a] group-data-[state=open]:text-white">
                    <ChevronDown
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180"
                    />
                  </span>
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="border-t border-[#e6e6dd]/70 px-5 pb-5 pt-4 text-sm leading-relaxed text-[#57635b] sm:px-6">
                  {item.answer}
                </p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
