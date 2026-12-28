'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { MailOpen } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import { coupleInitials } from '@/lib/invitation-data';
import {
  AmbientParticles,
  SplitText,
  ScrollCue,
  useReducedMotion,
  type ParticleKind,
} from '../motion';
import { alpha, contrastInk, isDarkSurface } from './editorial-helpers';

interface CoverSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
  guestName?: string;
  onOpen: () => void;
  /** Ambient drift behind the cover; each template picks what suits it. */
  particle?: ParticleKind;
  /** Optional bespoke watercolor illustration from public/studio/. */
  backdropSrc?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function CoverSection({
  invitation,
  theme,
  guestName,
  onOpen,
  particle = 'petal',
  backdropSrc,
}: CoverSectionProps) {
  const [isOpened, setIsOpened] = useState(false);
  const reduced = useReducedMotion();

  const handleOpen = () => {
    setIsOpened(true);
    onOpen();
  };

  const weddingDate = invitation.weddingDate
    ? format(new Date(invitation.weddingDate), 'd MMMM yyyy', { locale: id })
    : '';

  const dark = isDarkSurface(theme.colors.background);
  const buttonInk = contrastInk(theme.colors.primary);
  const initials = coupleInitials(invitation);

  return (
    <AnimatePresence>
      {!isOpened && (
        <motion.section
          className="wi-fixed fixed inset-y-0 left-[var(--wi-gutter)] right-[var(--wi-gutter)] z-50 flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 py-8"
          style={{ backgroundColor: theme.colors.background }}
          exit={
            reduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.06, filter: 'blur(6px)' }
          }
          transition={{ duration: 0.85, ease: EASE }}
        >
          {/* Optional watercolor studio illustration backdrop */}
          {backdropSrc && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={backdropSrc}
                alt=""
                className="h-full w-full scale-105 object-cover object-bottom opacity-60"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: dark
                    ? `linear-gradient(180deg, ${alpha(theme.colors.background, 'c8')} 0%, ${alpha(theme.colors.background, '9e')} 45%, ${alpha(theme.colors.background, 'dc')} 100%)`
                    : `linear-gradient(180deg, ${alpha(theme.colors.background, 'd6')} 0%, ${alpha(theme.colors.background, 'b0')} 46%, ${alpha(theme.colors.background, 'e0')} 100%)`,
                }}
              />
            </div>
          )}

          <AmbientParticles
            kind={particle}
            color={theme.colors.secondary}
            count={14}
          />

          {/* Soft atmospheric glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at 50% 35%, ${alpha(theme.colors.secondary, '24')}, transparent 68%)`,
            }}
          />

          {/* Atelier framed cover card */}
          <div
            className="relative z-10 flex w-full max-w-[380px] flex-col items-center rounded-[28px] border px-6 py-10 text-center shadow-xl backdrop-blur-[2px] sm:px-8 sm:py-12"
            style={{
              borderColor: alpha(theme.colors.secondary, '65'),
              backgroundColor: alpha(theme.colors.background, dark ? '99' : 'b8'),
            }}
          >
            {/* Inner hairline inset */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[20px] border"
              style={{ borderColor: alpha(theme.colors.secondary, '30') }}
            />

            {/* Monogram wax seal */}
            <motion.div
              className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border text-xs font-medium tracking-[0.18em]"
              style={{
                borderColor: alpha(theme.colors.secondary, '80'),
                backgroundColor: alpha(theme.colors.secondary, '1a'),
                color: theme.colors.primary,
                fontFamily: theme.fonts.heading,
              }}
              initial={reduced ? undefined : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              {initials}
            </motion.div>

            <motion.p
              className="mb-5 text-[11px] font-semibold uppercase tracking-[0.28em]"
              style={{
                color: theme.colors.secondary,
                fontFamily: theme.fonts.body,
              }}
              initial={reduced ? undefined : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.18 }}
            >
              The Wedding Of
            </motion.p>

            {/* Groom first, matching Indonesian invitation convention */}
            <SplitText
              as="h1"
              text={invitation.groomName}
              by="word"
              delay={0.3}
              className="text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl"
              style={{
                color: theme.colors.text,
                fontFamily: theme.fonts.heading,
              }}
              immediate
            />

            <motion.p
              className="my-1.5 text-3xl leading-none"
              style={{
                color: theme.colors.secondary,
                fontFamily: theme.fonts.script,
              }}
              initial={reduced ? undefined : { opacity: 0, scale: 0.65 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.65, ease: EASE }}
            >
              &amp;
            </motion.p>

            <SplitText
              as="p"
              text={invitation.brideName}
              by="word"
              delay={0.8}
              className="mb-6 text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl"
              style={{
                color: theme.colors.text,
                fontFamily: theme.fonts.heading,
              }}
              immediate
            />

            {weddingDate && (
              <motion.div
                className="mb-6 flex items-center justify-center gap-3"
                initial={reduced ? undefined : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.15, duration: 0.6 }}
              >
                <span
                  aria-hidden="true"
                  className="block h-px w-7"
                  style={{ backgroundColor: alpha(theme.colors.secondary, '85') }}
                />
                <span
                  className="text-xs font-medium tracking-[0.18em] tabular-nums"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  {weddingDate}
                </span>
                <span
                  aria-hidden="true"
                  className="block h-px w-7"
                  style={{ backgroundColor: alpha(theme.colors.secondary, '85') }}
                />
              </motion.div>
            )}

            {guestName && (
              <motion.div
                className="mb-6 w-full rounded-2xl border px-4 py-3"
                style={{
                  borderColor: alpha(theme.colors.secondary, '40'),
                  backgroundColor: alpha(theme.colors.secondary, '12'),
                }}
                initial={reduced ? undefined : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.35, duration: 0.55 }}
              >
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  Kepada Yth.
                </p>
                <p
                  className="mt-1 break-words text-sm font-semibold"
                  style={{
                    color: theme.colors.text,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  {guestName}
                </p>
              </motion.div>
            )}

            <motion.div
              className="relative inline-block"
              initial={reduced ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.55, ease: EASE }}
            >
              {!reduced && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full"
                  style={{
                    border: `1px solid ${theme.colors.primary}`,
                    animation: 'wi-pulse-ring 2.6s ease-out infinite',
                  }}
                />
              )}
              <motion.button
                type="button"
                onClick={handleOpen}
                className="relative inline-flex min-h-11 items-center gap-2 rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] shadow-md transition-opacity hover:opacity-95"
                style={{
                  backgroundColor: theme.colors.primary,
                  color: buttonInk,
                  fontFamily: theme.fonts.body,
                }}
                whileHover={reduced ? undefined : { scale: 1.04 }}
                whileTap={reduced ? undefined : { scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              >
                <MailOpen size={15} aria-hidden="true" />
                Buka Undangan
              </motion.button>
            </motion.div>
          </div>

          <ScrollCue color={theme.colors.textMuted} />
        </motion.section>
      )}
    </AnimatePresence>
  );
}
