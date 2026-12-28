import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Board } from '@/components/studio/artboard';
import { stock, preset, demo, collectionKeys, collections } from '@/lib/studio';

export function TemplateShowcase() {
  return (
    <section
      id="template"
      className="scroll-mt-16 bg-primary-900 px-6 py-16 text-white sm:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl tracking-tight sm:text-5xl">
            Koleksi studio
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-primary-100">
            Pilih ilustrasi untuk mulai mendesain. Warna, tipografi, dan gerakan
            bisa diubah langsung di kanvas.
          </p>
        </div>
        <div className="grid gap-9 sm:grid-cols-3 sm:gap-6">
          {collectionKeys.map((k, i) => (
            <Link
              key={k}
              href={'/templates/studio?koleksi=' + k}
              className="group"
            >
              <div
                className="relative isolate flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl"
                style={{ backgroundColor: collections[k].paper }}
              >
                <div
                  className="absolute inset-0 -z-10 scale-125 bg-cover opacity-60 blur-lg"
                  style={{ backgroundImage: 'url(' + stock(k) + ')' }}
                />
                <div className="w-[58%] overflow-hidden rounded-lg shadow-2xl transition-transform duration-500 group-hover:scale-105">
                  <Board page={preset(k).cover} details={demo} />
                </div>
              </div>
              <h3 className="mt-4 flex items-center gap-3 font-display text-2xl">
                <span className="font-sans text-xs text-secondary-300">
                  0{i + 1}
                </span>
                {collections[k].label}
                <ArrowUpRight className="ml-auto" />
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
