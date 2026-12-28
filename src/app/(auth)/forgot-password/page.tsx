'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, MailCheck, ArrowLeft } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/crud-form';

const schema = z.object({
  email: z.string().trim().min(1, 'Email wajib diisi').email('Email tidak valid'),
});

type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const requestReset = trpc.user.requestPasswordReset.useMutation();

  const onSubmit = async (values: FormValues) => {
    try {
      await requestReset.mutateAsync({ email: values.email });
    } catch {
      // Uniform response avoids revealing whether an address is registered.
    }
    setSentTo(values.email);
  };

  if (sentTo) {
    return (
      <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 text-center shadow-sm sm:p-9">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#c8decb] bg-[#edf5ef] text-[#1f5941]">
          <MailCheck className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          Cek email Anda
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#647168]">
          Jika <strong className="text-[#1d3d33]">{sentTo}</strong> terdaftar, kami
          sudah mengirim tautan untuk mengatur ulang password. Tautan berlaku 1 jam.
        </p>
        <p className="mt-3 text-xs text-[#647168]">
          Tidak menerima email? Periksa folder spam, atau coba lagi beberapa saat lagi.
        </p>
        <Button asChild className="mt-6 h-11 w-full rounded-full gap-2">
          <Link href="/login">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke halaman masuk
          </Link>
        </Button>
      </section>
    );
  }

  return (
    <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 shadow-sm sm:p-9">
      <div className="mb-7 text-center lg:text-left">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
          Pemulihan Akun
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          Lupa password
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#647168]">
          Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat password
          baru.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField
          id="forgot-email"
          label="Email"
          error={errors.email?.message}
          required
        >
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="nama@email.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'forgot-email-error' : undefined}
            className="flex min-h-11 w-full rounded-xl border border-[#d6d9ce] bg-[#fffefa] px-3.5 py-2 text-base text-[#1d3d33] placeholder:text-[#7c887e] transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm"
            {...register('email')}
          />
        </FormField>

        <Button
          type="submit"
          className="h-11 w-full rounded-full"
          disabled={requestReset.isLoading}
        >
          {requestReset.isLoading && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          Kirim tautan reset
        </Button>
      </form>

      <p className="mt-7 border-t border-[#e6e6dd] pt-5 text-center text-sm text-[#647168]">
        Ingat password Anda?{' '}
        <Link href="/login" className="font-semibold text-[#255b4a] hover:underline">
          Masuk
        </Link>
      </p>
    </section>
  );
}
