'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, KeyRound, AlertCircle, CheckCircle2 } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { notify } from '@/lib/notify';
import { Button } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/crud-form';
import { Skeleton } from '@/components/ui/skeleton';

const schema = z
  .object({
    password: z.string().min(8, 'Password minimal 8 karakter'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [done, setDone] = useState(false);

  const { data: tokenCheck, isLoading: checking } =
    trpc.user.checkPasswordResetToken.useQuery(
      { token },
      { enabled: token.length > 0, retry: false }
    );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const resetPassword = trpc.user.resetPassword.useMutation({
    onSuccess: () => {
      setDone(true);
      notify.success('Password berhasil diubah');
    },
    onError: (error) => notify.error(error.message || 'Gagal mengubah password'),
  });

  if (done) {
    return (
      <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 text-center shadow-sm sm:p-9">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#c8decb] bg-[#edf5ef] text-[#1f5941]">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          Password diperbarui
        </h1>
        <p className="mt-2 text-sm text-[#647168]">
          Silakan masuk kembali menggunakan password baru Anda.
        </p>
        <Button
          type="button"
          className="mt-6 h-11 w-full rounded-full"
          onClick={() => router.push('/login')}
        >
          Masuk sekarang
        </Button>
      </section>
    );
  }

  if (!token || (!checking && !tokenCheck?.valid)) {
    const expired = tokenCheck?.reason === 'expired';
    return (
      <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 text-center shadow-sm sm:p-9">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-destructive/20 bg-destructive/10 text-destructive">
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          {expired ? 'Tautan kedaluwarsa' : 'Tautan tidak valid'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#647168]">
          {expired
            ? 'Tautan reset hanya berlaku 1 jam. Silakan minta tautan baru.'
            : 'Tautan ini tidak dikenali atau sudah pernah dipakai.'}
        </p>
        <div className="mt-6 space-y-2.5">
          <Button asChild className="h-11 w-full rounded-full">
            <Link href="/forgot-password">Minta tautan baru</Link>
          </Button>
          <Button asChild variant="outline" className="h-11 w-full rounded-full">
            <Link href="/login">Kembali ke halaman masuk</Link>
          </Button>
        </div>
      </section>
    );
  }

  if (checking) {
    return (
      <section className="space-y-4 rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-8 shadow-sm">
        <Skeleton className="mx-auto h-8 w-44" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
      </section>
    );
  }

  return (
    <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 shadow-sm sm:p-9">
      <div className="mb-7 text-center lg:text-left">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e6e6dd] bg-[#f4f6f2] text-[#255b4a] lg:mx-0">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          Buat password baru
        </h1>
        <p className="mt-1.5 text-sm text-[#647168]">
          Masukkan password baru yang kuat untuk akun Anda.
        </p>
      </div>

      <form
        onSubmit={handleSubmit((values) =>
          resetPassword.mutate({ token, newPassword: values.password })
        )}
        className="space-y-4"
        noValidate
      >
        <PasswordInput
          id="reset-password"
          label="Password Baru"
          hint="Minimal 8 karakter."
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          error={errors.password?.message}
          required
          {...register('password')}
        />
        <PasswordInput
          id="reset-confirm"
          label="Konfirmasi Password Baru"
          autoComplete="new-password"
          placeholder="Ulangi password baru"
          error={errors.confirmPassword?.message}
          required
          {...register('confirmPassword')}
        />
        <Button
          type="submit"
          className="h-11 w-full rounded-full"
          disabled={resetPassword.isLoading}
        >
          {resetPassword.isLoading && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          Simpan password baru
        </Button>
      </form>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
