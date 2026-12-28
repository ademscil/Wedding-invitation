'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MESSAGES: Record<string, { title: string; detail: string }> = {
  Configuration: {
    title: 'Masuk sedang bermasalah',
    detail:
      'Ada pengaturan di sisi server yang belum lengkap, jadi proses masuk tidak bisa dilanjutkan. Silakan coba lagi nanti.',
  },
  AccessDenied: {
    title: 'Akses ditolak',
    detail: 'Akun Anda tidak memiliki izin untuk masuk ke halaman ini.',
  },
  Verification: {
    title: 'Tautan sudah tidak berlaku',
    detail:
      'Tautan masuk yang Anda gunakan sudah kedaluwarsa atau pernah dipakai. Silakan minta tautan baru.',
  },
  OAuthAccountNotLinked: {
    title: 'Email sudah terdaftar',
    detail:
      'Email ini sudah pernah didaftarkan dengan cara masuk yang berbeda. Masuk memakai email dan password Anda, lalu hubungkan Google dari halaman profil.',
  },
  OAuthSignin: {
    title: 'Gagal menghubungi Google',
    detail: 'Proses masuk lewat Google tidak selesai. Silakan coba sekali lagi.',
  },
  OAuthCallback: {
    title: 'Gagal menyelesaikan proses masuk',
    detail: 'Google tidak mengembalikan data yang dibutuhkan. Silakan coba lagi.',
  },
};

const FALLBACK = {
  title: 'Gagal masuk',
  detail: 'Terjadi kendala saat memproses permintaan Anda. Silakan coba lagi.',
};

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const code = searchParams.get('error') ?? '';
  const { title, detail } = MESSAGES[code] ?? FALLBACK;

  return (
    <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 text-center shadow-sm sm:p-9">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-destructive/20 bg-destructive/10 text-destructive">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </div>
      <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
        {title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#647168]">{detail}</p>

      <div className="mt-7 space-y-2.5">
        <Button asChild className="h-11 w-full rounded-full gap-2">
          <Link href="/login">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke halaman masuk
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-11 w-full rounded-full border-[#d6d9ce]"
        >
          <Link href="/">Ke beranda</Link>
        </Button>
      </div>

      {code && (
        <p className="mt-5 inline-block rounded-full border border-[#e6e6dd] bg-[#f8f8f3] px-3 py-1 font-mono text-[11px] text-[#647168]">
          Kode: {code}
        </p>
      )}
    </section>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={null}>
      <AuthErrorContent />
    </Suspense>
  );
}
