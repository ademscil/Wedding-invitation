import Link from 'next/link';
import { CheckCircle2, XCircle, Clock, ArrowUpRight } from 'lucide-react';
import { prisma } from '@/lib/db';
import { consumeVerificationToken } from '@/server/lib/verification';
import { Button } from '@/components/ui/button';

export const metadata = { title: 'Verifikasi Email' };

// The token is consumed on load, so this must never be cached.
export const dynamic = 'force-dynamic';

const OUTCOMES = {
  verified: {
    icon: CheckCircle2,
    wrap: 'border-[#c8decb] bg-[#edf5ef] text-[#1f5941]',
    title: 'Email berhasil diverifikasi',
    body: 'Terima kasih. Akun Anda kini sepenuhnya aktif dan siap digunakan.',
  },
  'already-verified': {
    icon: CheckCircle2,
    wrap: 'border-[#c8decb] bg-[#edf5ef] text-[#1f5941]',
    title: 'Email sudah diverifikasi',
    body: 'Alamat email ini sudah diverifikasi sebelumnya.',
  },
  expired: {
    icon: Clock,
    wrap: 'border-[#d6b376]/60 bg-[#fcf4e2] text-[#7c552c]',
    title: 'Tautan sudah kedaluwarsa',
    body: 'Tautan verifikasi berlaku 24 jam. Silakan minta tautan baru dari dashboard.',
  },
  invalid: {
    icon: XCircle,
    wrap: 'border-destructive/20 bg-destructive/10 text-destructive',
    title: 'Tautan tidak valid',
    body: 'Tautan verifikasi tidak dikenali atau sudah digunakan. Silakan minta tautan baru dari dashboard.',
  },
} as const;

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const result = await consumeVerificationToken(
    prisma,
    searchParams.token ?? ''
  );

  const outcome = OUTCOMES[result.status];
  const Icon = outcome.icon;

  return (
    <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-8 text-center shadow-sm sm:p-10">
      <div
        className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border ${outcome.wrap}`}
      >
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
        {outcome.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#647168]">{outcome.body}</p>
      <Button asChild className="mt-7 h-11 w-full rounded-full gap-1.5">
        <Link href="/dashboard">
          Ke dashboard
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Button>
    </section>
  );
}
