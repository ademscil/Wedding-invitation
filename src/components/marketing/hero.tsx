'use client';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Board } from '@/components/studio/artboard';
import { demo, preset } from '@/lib/studio';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#faf8f1]">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 pb-14 pt-28 sm:px-10 lg:min-h-[740px] lg:grid-cols-[.95fr_1.05fr] lg:gap-4 lg:pb-20 lg:pt-36">
        <div className="relative z-10 text-center lg:text-left">
          <div className="mb-6 flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-[.24em] text-primary-600 lg:justify-start">
            <span className="h-px w-10 bg-secondary-600" />
            Studio undangan digital
          </div>
          <h1 className="font-display text-[clamp(44px,5vw,76px)] leading-[1.1] tracking-[-.05em] text-primary-900">
            Undangan yang
            <br />
            bercerita tentang
            <br />
            <em className="font-normal text-primary">kalian berdua.</em>
          </h1>
          <p className="mx-auto mt-7 max-w-[425px] leading-7 text-primary-700 lg:mx-0">
            Susun foto dan tulisan di kanvas, hidupkan dengan animasi, lalu
            kirim undangan personal lengkap dengan RSVP dan peta lokasi.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
            <Button asChild size="lg" className="h-12 gap-3 rounded-full px-6">
              <Link href="/templates/studio">
                Coba studio desain <ArrowUpRight size={18} />
              </Link>
            </Button>
            <a
              href="#template"
              className="flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Lihat koleksi <ArrowRight size={16} />
            </a>
          </div>
        </div>
        <div className="relative mx-auto aspect-[1.1] w-full max-w-[620px]">
          <div className="absolute inset-[9%] rounded-full bg-[#e9dcc7] blur-3xl" />
          {(['malam', 'mawar', 'taman'] as const).map((k, i) => (
            <Link
              key={k}
              aria-label={'Buka desain ' + k}
              href={'/templates/studio?koleksi=' + k}
              className={
                'absolute overflow-hidden rounded-[3%] shadow-[2px_20px_38px_-12px_#32231173] transition-transform duration-500 hover:z-10 hover:rotate-0 hover:scale-105 ' +
                [
                  'left-[6%] top-[14%] w-[39%] -rotate-[13deg]',
                  'right-[5%] top-[14%] w-[39%] rotate-[13deg]',
                  'left-[26%] top-[2%] w-[48%]',
                ][i]
              }
            >
              <Board
                page={preset(k).cover}
                details={
                  i === 0
                    ? { ...demo, groomName: 'Raka', brideName: 'Ayu' }
                    : i === 1
                      ? { ...demo, groomName: 'Dimas', brideName: 'Alina' }
                      : demo
                }
                play={i === 2}
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
