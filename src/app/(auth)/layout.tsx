import Link from 'next/link';
import { Wordmark } from '@/components/ui/wordmark';
import { Providers } from '@/components/providers/TRPCProvider';
import { CardTransition } from '@/components/ui/page-transition';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    /*
     * The auth screens call tRPC directly — password reset issues and consumes
     * its token through it — so this group needs the provider too.
     */
    <Providers>
      <div className="grid min-h-screen bg-[#f8f8f3] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* Desktop Editorial Showcase Panel */}
        <aside
          aria-hidden="true"
          className="relative hidden overflow-hidden bg-[#172f28] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/studio/taman.webp"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-bottom opacity-85"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(23,47,40,0.88) 0%, rgba(23,47,40,0.45) 45%, rgba(23,47,40,0.86) 100%)',
            }}
          />

          <div className="relative z-10">
            <Link href="/" className="inline-flex">
              <Wordmark className="text-[#fffaf0]" />
            </Link>
          </div>

          <div className="relative z-10 max-w-md space-y-5 text-[#fffaf0]">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e4bd80]">
              <span className="h-px w-8 bg-[#e4bd80]/80" />
              Atelier Undangan Digital
            </p>
            <h2 className="font-display text-4xl font-medium leading-[1.15] tracking-[-0.03em] xl:text-5xl">
              Rangkai undangan yang terasa hangat dan personal.
            </h2>
            <p className="text-sm leading-relaxed text-[#e6e9e0]/90">
              Mulai dari ilustrasi watercolor, sesuaikan setiap lapisan di studio
              desain, hingga pantau konfirmasi kehadiran tamu dalam satu tempat.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-[#f2ead9]">
              <span className="rounded-full border border-white/25 bg-black/20 px-3.5 py-1.5 backdrop-blur-sm">
                Studio Kanvas Visual
              </span>
              <span className="rounded-full border border-white/25 bg-black/20 px-3.5 py-1.5 backdrop-blur-sm">
                RSVP &amp; QR Check-in
              </span>
              <span className="rounded-full border border-white/25 bg-black/20 px-3.5 py-1.5 backdrop-blur-sm">
                14 Template Klasik
              </span>
            </div>
          </div>
        </aside>

        {/* Form Column */}
        <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 flex justify-center lg:hidden">
              <Link href="/">
                <Wordmark />
              </Link>
            </div>
            <CardTransition>{children}</CardTransition>
            <p className="mt-6 text-center text-xs text-[#647168]">
              <Link href="/" className="hover:text-[#1d3d33] hover:underline">
                Kembali ke beranda WedInvite
              </Link>
            </p>
          </div>
        </main>
      </div>
    </Providers>
  );
}
