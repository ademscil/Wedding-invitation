'use client';

import { useState, useEffect } from 'react';
import { signIn, getProviders } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FormField, FormNotice, PasswordInput } from '@/components/ui/crud-form';
import { registerSchema, type RegisterInput } from '@/lib/validations/auth';
import { registerUser } from './action';

const inputClass =
  'flex min-h-11 w-full rounded-xl border border-[#d6d9ce] bg-[#fffefa] px-3.5 py-2 text-base text-[#1d3d33] placeholder:text-[#7c887e] transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 sm:text-sm';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasGoogle, setHasGoogle] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getProviders()
      .then((providers) => {
        if (!cancelled) setHasGoogle(Boolean(providers?.google));
      })
      .catch(() => {
        // Offering no third-party button is the safe fallback.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    setError(null);

    const result = await registerUser({
      name: data.name,
      email: data.email,
      password: data.password,
    });

    if (result.error) {
      setError(result.error);
      setIsLoading(false);
      return;
    }

    const signInResult = await signIn('credentials', {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    setIsLoading(false);

    if (signInResult?.error) {
      setError('Registrasi berhasil, silakan masuk.');
      router.push('/login');
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  return (
    <section className="rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 shadow-sm sm:p-9">
      <div className="mb-7 text-center lg:text-left">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#776340]">
          Mulai Gratis
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-[#1d3d33]">
          Buat akun WedInvite
        </h1>
        <p className="mt-1.5 text-sm text-[#647168]">
          Susun undangan pertama Anda hanya dalam beberapa menit.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {error && <FormNotice variant="error">{error}</FormNotice>}

        <FormField
          id="register-name"
          label="Nama Lengkap"
          error={errors.name?.message}
          required
        >
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Nama Anda"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            className={inputClass}
            {...register('name')}
          />
        </FormField>

        <FormField
          id="register-email"
          label="Email"
          error={errors.email?.message}
          required
        >
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="nama@email.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            className={inputClass}
            {...register('email')}
          />
        </FormField>

        <PasswordInput
          id="register-password"
          label="Password"
          hint="Minimal 6 karakter."
          autoComplete="new-password"
          placeholder="Buat password"
          error={errors.password?.message}
          required
          {...register('password')}
        />

        <PasswordInput
          id="register-confirm"
          label="Konfirmasi Password"
          autoComplete="new-password"
          placeholder="Ulangi password"
          error={errors.confirmPassword?.message}
          required
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          className="mt-2 h-11 w-full rounded-full gap-1.5"
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          Daftar Sekarang
          {!isLoading && <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
        </Button>
      </form>

      {hasGoogle && (
        <>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <span className="w-full border-t border-[#e6e6dd]" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-[0.14em]">
              <span className="bg-[#fffefa] px-3 text-[#647168]">
                Atau daftar dengan
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-full border-[#d6d9ce] bg-[#fffefa] hover:bg-[#f4f6f2]"
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
          >
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Google
          </Button>
        </>
      )}

      <p className="mt-7 border-t border-[#e6e6dd] pt-5 text-center text-sm text-[#647168]">
        Sudah punya akun?{' '}
        <Link href="/login" className="font-semibold text-[#255b4a] hover:underline">
          Masuk
        </Link>
      </p>
    </section>
  );
}
