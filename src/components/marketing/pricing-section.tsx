'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, Minus, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SUBSCRIPTION_TIERS } from '@/lib/constants';
import { cn } from '@/lib/utils';

function formatPrice(price: number) {
  if (price === 0) return 'Gratis';
  return `Rp ${price.toLocaleString('id-ID')}`;
}

function formatLimit(val: number) {
  return val === -1 ? 'Tanpa batas' : String(val);
}

type TierKey = keyof typeof SUBSCRIPTION_TIERS;

const tierOrder: TierKey[] = ['FREE', 'STARTER', 'PREMIUM', 'BUSINESS'];

const tierDescriptions: Record<TierKey, string> = {
  FREE: 'Coba studio desain dan bagikan gratis tanpa kartu kredit.',
  STARTER: 'Satu acara lengkap dengan galeri foto dan musik latar.',
  PREMIUM: 'Bebas watermark, 1.000 tamu, QR check-in, dan broadcast.',
  BUSINESS: 'Ruang kerja tanpa batas untuk Wedding Organizer dan vendor.',
};

const featureLabels: {
  key: string;
  label: string;
  type: 'number' | 'boolean';
  field: keyof (typeof SUBSCRIPTION_TIERS)['FREE'];
  comingSoon?: boolean;
}[] = [
  { key: 'invitations', label: 'undangan', type: 'number', field: 'maxInvitations' },
  { key: 'guests', label: 'tamu', type: 'number', field: 'maxGuests' },
  { key: 'gallery', label: 'foto galeri', type: 'number', field: 'maxGalleryImages' },
  { key: 'love', label: 'Love Story', type: 'boolean', field: 'hasLoveStory' },
  { key: 'music', label: 'Musik latar kustom', type: 'boolean', field: 'hasCustomMusic' },
  { key: 'analytics', label: 'Analitik kunjungan', type: 'boolean', field: 'hasAnalytics' },
  { key: 'broadcast', label: 'Broadcast WhatsApp', type: 'boolean', field: 'hasBroadcast' },
  { key: 'export', label: 'Export data tamu', type: 'boolean', field: 'hasExport' },
  { key: 'qr', label: 'QR check-in', type: 'boolean', field: 'hasQrCheckin' },
  { key: 'planner', label: 'Event planner', type: 'boolean', field: 'hasEventPlanner' },
];

export function PricingSection({ standalone = false }: { standalone?: boolean }) {
  return (
    <section
      id="harga"
      className="scroll-mt-20 bg-[#f8f8f3] px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {!standalone && (
          <div className="text-center">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#776340]">
              <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
              Paket &amp; Harga
              <span className="h-px w-8 bg-[#b49052]" aria-hidden="true" />
            </p>
            <h2 className="mt-4 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33] sm:text-5xl">
              Pilih paket yang sesuai
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#647168] sm:text-base">
              Sekali bayar tanpa biaya tersembunyi. Mulai gratis, tingkatkan kapan
              saja mengikuti kebutuhan hari bahagia Anda.
            </p>
          </div>
        )}

        <div
          className={cn(
            'grid gap-5 md:grid-cols-2 lg:grid-cols-4',
            standalone ? 'mt-4' : 'mt-14'
          )}
        >
          {tierOrder.map((key, i) => {
            const tier = SUBSCRIPTION_TIERS[key];
            const isPopular = key === 'PREMIUM';
            const isStarter = key === 'STARTER';

            return (
              <motion.article
                key={key}
                className={cn(
                  'relative flex flex-col rounded-[22px] border p-6 transition-shadow hover:shadow-lg sm:p-7',
                  isPopular
                    ? 'border-[#1d3d33] bg-[#1d3d33] text-[#f8f6ee] shadow-xl'
                    : isStarter
                      ? 'border-[#c6a66e] bg-[#fffefa] text-[#1d3d33] shadow-sm'
                      : 'border-[#e6e6dd] bg-[#fffefa] text-[#1d3d33]'
                )}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                {isPopular && (
                  <span className="absolute -top-3 left-6 rounded-full bg-[#e4bd80] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1d3d33] shadow-sm">
                    Paling Lengkap
                  </span>
                )}
                {isStarter && (
                  <span className="absolute -top-3 left-6 rounded-full bg-[#255b4a] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#faf8f1] shadow-sm">
                    Nilai Terbaik
                  </span>
                )}

                <h3
                  className={cn(
                    'font-display text-2xl font-medium tracking-[-0.02em]',
                    isPopular ? 'text-[#fffaf0]' : 'text-[#1d3d33]'
                  )}
                >
                  {tier.name}
                </h3>
                <p
                  className={cn(
                    'mt-2 min-h-[40px] text-xs leading-relaxed',
                    isPopular ? 'text-[#cfe0d7]' : 'text-[#647168]'
                  )}
                >
                  {tierDescriptions[key]}
                </p>

                <div
                  className={cn(
                    'mt-5 border-b pb-5',
                    isPopular ? 'border-white/15' : 'border-[#e6e6dd]'
                  )}
                >
                  <p className="font-display text-3xl font-medium tabular-nums tracking-[-0.02em]">
                    {formatPrice(tier.price)}
                  </p>
                  <p
                    className={cn(
                      'mt-1 text-xs',
                      isPopular ? 'text-[#e4bd80]' : 'text-[#776340]'
                    )}
                  >
                    {tier.price > 0
                      ? `Sekali bayar · Aktif ${tier.duration}`
                      : 'Aktif 3 bulan · Tanpa kartu kredit'}
                  </p>
                </div>

                <ul className="mt-5 flex-1 space-y-3">
                  {featureLabels.map((feat) => {
                    const val = tier[feat.field];
                    const enabled = feat.comingSoon
                      ? false
                      : feat.type === 'boolean'
                        ? Boolean(val)
                        : true;

                    return (
                      <li key={feat.key} className="flex items-start gap-2.5 text-sm">
                        {enabled ? (
                          <span
                            className={cn(
                              'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                              isPopular
                                ? 'bg-[#e4bd80]/20 text-[#e4bd80]'
                                : 'bg-[#dbeadb] text-[#1f5941]'
                            )}
                            aria-hidden="true"
                          >
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                        ) : (
                          <span
                            className={cn(
                              'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center',
                              isPopular ? 'text-white/30' : 'text-[#b5bcb2]'
                            )}
                            aria-hidden="true"
                          >
                            <Minus className="h-3 w-3" />
                          </span>
                        )}
                        <span
                          className={cn(
                            enabled
                              ? isPopular
                                ? 'text-[#f2f4ec]'
                                : 'text-[#2c473e]'
                              : isPopular
                                ? 'text-white/40'
                                : 'text-[#9aa39b]'
                          )}
                        >
                          {feat.type === 'number'
                            ? `${formatLimit(val as number)} ${feat.label}`
                            : feat.label}
                          {!enabled && (
                            <span className="visually-hidden"> (tidak termasuk)</span>
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <Button
                  className={cn(
                    'mt-7 h-11 w-full rounded-full gap-1.5',
                    isPopular
                      ? 'bg-[#e4bd80] text-[#1d3d33] hover:bg-[#edd09d]'
                      : isStarter
                        ? 'bg-[#1d3d33] text-[#faf8f1] hover:bg-[#255b4a]'
                        : 'border-[#c9cec3] bg-transparent text-[#1d3d33] hover:bg-[#f0f5f2]'
                  )}
                  variant={isPopular || isStarter ? 'default' : 'outline'}
                  asChild
                >
                  <Link href="/register">
                    {tier.price === 0 ? 'Mulai Gratis' : 'Pilih Paket'}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
