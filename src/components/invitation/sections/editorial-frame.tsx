'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { TemplateTheme } from '@/templates/types';
import { useReducedMotion } from '../motion';
import { alpha, isDarkSurface } from './editorial-helpers';

/**
 * Editorial opening hero band used inside classic wedding templates so every
 * classic design harmonizes with the revamped WedInvite atelier aesthetic
 * (bespoke watercolor backdrop, refined Playfair Display typography, optional
 * animated WebP butterfly accent, and graceful greeting rhythm).
 */
export function ClassicEditorialHero({
  theme,
  eyebrow,
  title,
  subtitle,
  backdropSrc,
  showButterfly = false,
  children,
}: {
  theme: TemplateTheme;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  backdropSrc?: string;
  showButterfly?: boolean;
  children?: ReactNode;
}) {
  const reduced = useReducedMotion();
  const dark = isDarkSurface(theme.colors.background);
  const scrimTop = alpha(theme.colors.background, dark ? 'd9' : 'cc');
  const scrimMid = alpha(theme.colors.background, dark ? 'b8' : 'b0');
  const scrimBot = theme.colors.background;

  return (
    <section
      className="relative overflow-hidden px-6 pb-14 pt-16 text-center"
      style={{ backgroundColor: theme.colors.background }}
    >
      {backdropSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={backdropSrc}
            alt=""
            className="h-full w-full scale-105 object-cover object-bottom opacity-45"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(180deg, ${scrimTop} 0%, ${scrimMid} 42%, ${scrimBot} 100%)`,
            }}
          />
        </div>
      )}

      {showButterfly && !reduced && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/studio/kupu.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-8 h-10 w-10 object-contain opacity-90 wi-float"
        />
      )}

      <motion.div
        className="relative mx-auto max-w-md space-y-4"
        initial={reduced ? undefined : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        {eyebrow && (
          <div className="inline-flex items-center justify-center gap-3">
            <span
              className="h-px w-7"
              style={{ backgroundColor: alpha(theme.colors.secondary, '90') }}
              aria-hidden="true"
            />
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{
                color: theme.colors.secondary,
                fontFamily: theme.fonts.body,
              }}
            >
              {eyebrow}
            </span>
            <span
              className="h-px w-7"
              style={{ backgroundColor: alpha(theme.colors.secondary, '90') }}
              aria-hidden="true"
            />
          </div>
        )}

        {title && (
          <h2
            className="text-3xl leading-snug sm:text-4xl"
            style={{
              color: theme.colors.primary,
              fontFamily: theme.fonts.script,
            }}
          >
            {title}
          </h2>
        )}

        {subtitle && (
          <p
            className="mx-auto max-w-sm text-xs leading-relaxed sm:text-sm"
            style={{
              color: theme.colors.textMuted,
              fontFamily: theme.fonts.body,
            }}
          >
            {subtitle}
          </p>
        )}

        {children}
      </motion.div>
    </section>
  );
}

/** Framed editorial quote card for classic invitations. */
export function ClassicQuoteCard({
  quote,
  attribution,
  theme,
}: {
  quote: string;
  attribution?: string;
  theme: TemplateTheme;
}) {
  const reduced = useReducedMotion();
  return (
    <section
      className="px-6 py-14"
      style={{ backgroundColor: theme.colors.background }}
    >
      <motion.figure
        className="mx-auto max-w-md rounded-[22px] border px-6 py-8 text-center"
        style={{
          borderColor: alpha(theme.colors.secondary, '45'),
          backgroundColor: alpha(theme.colors.secondary, '0e'),
        }}
        initial={reduced ? undefined : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      >
        <span
          aria-hidden="true"
          className="mb-2 block text-3xl leading-none opacity-60"
          style={{
            color: theme.colors.secondary,
            fontFamily: theme.fonts.heading,
          }}
        >
          &ldquo;
        </span>
        <blockquote
          className="text-sm italic leading-relaxed sm:text-base"
          style={{
            color: theme.colors.text,
            fontFamily: theme.fonts.heading,
          }}
        >
          {quote}
        </blockquote>
        {attribution && (
          <figcaption
            className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{
              color: theme.colors.secondary,
              fontFamily: theme.fonts.body,
            }}
          >
            {attribution}
          </figcaption>
        )}
      </motion.figure>
    </section>
  );
}

/** Refined hairline rule divider with center diamond flourish. */
export function ClassicDivider({
  theme,
  symbol,
}: {
  theme: TemplateTheme;
  symbol?: ReactNode;
}) {
  return (
    <div
      className="flex items-center justify-center gap-3 px-10 py-5"
      aria-hidden="true"
    >
      <span
        className="h-px flex-1 max-w-24"
        style={{
          background: `linear-gradient(90deg, transparent, ${alpha(theme.colors.secondary, '85')})`,
        }}
      />
      {symbol ?? (
        <span
          className="h-2 w-2 rotate-45 border"
          style={{
            borderColor: theme.colors.secondary,
            backgroundColor: alpha(theme.colors.primary, '25'),
          }}
        />
      )}
      <span
        className="h-px flex-1 max-w-24"
        style={{
          background: `linear-gradient(270deg, transparent, ${alpha(theme.colors.secondary, '85')})`,
        }}
      />
    </div>
  );
}
