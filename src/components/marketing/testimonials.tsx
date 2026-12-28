'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Rina & Andi',
    role: 'Pengantin · Jakarta',
    quote:
      'WedInvite memudahkan kami menyusun undangan digital yang hangat dan rapi. Tamu-tamu kami terkesan saat membuka sampul dan animasinya.',
    rating: 5,
    initials: 'RA',
  },
  {
    name: 'Sari & Budi',
    role: 'Pengantin · Bandung',
    quote:
      'Fitur RSVP online dan ringkasan kehadiran sangat membantu kami mengatur porsi katering tanpa rekap manual di chat.',
    rating: 5,
    initials: 'SB',
  },
  {
    name: 'Maya & Dimas',
    role: 'Pengantin · Surabaya',
    quote:
      'Kami hemat biaya cetak dan hasilnya terasa seperti undangan butik. Amplop digitalnya juga langsung masuk ke rekening pribadi.',
    rating: 5,
    initials: 'MD',
  },
];

export function Testimonials() {
  return (
    <section className="bg-[#fffefa] px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#776340]">
            <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
            Cerita Pasangan
            <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
          </p>
          <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33] sm:text-5xl">
            Apa kata mereka
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#647168] sm:text-base">
            Ribuan pasangan telah mempercayakan momen perayaan mereka bersama
            WedInvite.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.figure
              key={t.name}
              className="flex flex-col rounded-[22px] border border-[#e6e6dd] bg-[#f8f8f3] p-7 transition-shadow hover:shadow-md"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <div
                className="flex gap-1"
                aria-label={`${t.rating} dari 5 bintang`}
              >
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star
                    key={j}
                    aria-hidden="true"
                    className="h-4 w-4 fill-[#c89a4b] text-[#c89a4b]"
                  />
                ))}
              </div>

              <blockquote className="mt-5 flex-1 font-display text-lg italic leading-relaxed text-[#1d3d33]">
                &ldquo;{t.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-6 flex items-center gap-3 border-t border-[#e6e6dd] pt-5">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d6be93] bg-[#fcf1dc] font-display text-xs font-semibold tracking-wider text-[#77582a]"
                >
                  {t.initials}
                </span>
                <div>
                  <p className="font-display text-base font-medium text-[#1d3d33]">
                    {t.name}
                  </p>
                  <p className="text-xs text-[#647168]">{t.role}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
