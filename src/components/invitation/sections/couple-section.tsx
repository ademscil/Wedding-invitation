'use client';

import { motion } from 'framer-motion';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import { useReducedMotion } from '../motion';
import { alpha } from './editorial-helpers';

interface CoupleSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
  studio?: boolean;
}

function PersonCard({
  name,
  parents,
  photo,
  label,
  theme,
  delay,
  studio,
  from = 'left',
}: {
  name: string;
  parents?: string | null;
  photo?: string | null;
  label: string;
  theme: TemplateTheme;
  delay: number;
  studio?: boolean;
  from?: 'left' | 'right';
}) {
  const reduced = useReducedMotion();
  const initialLetter = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <motion.div
      className="flex flex-col items-center text-center"
      initial={
        reduced ? undefined : { opacity: 0, x: from === 'left' ? -32 : 32 }
      }
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {(!studio || photo) && (
        <motion.div
          className="relative mb-5 border p-2"
          style={{
            borderRadius: '999px 999px 28px 28px',
            borderColor: alpha(theme.colors.secondary, '75'),
            backgroundColor: alpha(theme.colors.secondary, '10'),
          }}
          initial={reduced ? undefined : { scale: 0.9 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{
            duration: 0.85,
            delay: delay + 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div
            className="h-48 w-36 overflow-hidden sm:h-52 sm:w-40"
            style={{
              borderRadius: '999px 999px 22px 22px',
              backgroundColor: alpha(theme.colors.secondary, '1f'),
            }}
          >
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={photo}
                alt={name}
                className={
                  reduced
                    ? 'h-full w-full object-cover'
                    : 'wi-ken-burns h-full w-full object-cover'
                }
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-full w-full flex-col items-center justify-center gap-1"
                style={{ color: theme.colors.primary }}
              >
                <span
                  className="text-5xl font-medium opacity-85"
                  style={{ fontFamily: theme.fonts.heading }}
                >
                  {initialLetter}
                </span>
                <span
                  className="text-[10px] uppercase tracking-[0.22em] opacity-65"
                  style={{ fontFamily: theme.fonts.body }}
                >
                  {label === 'Mempelai Wanita' ? 'Bride' : 'Groom'}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      )}

      <p
        className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.24em]"
        style={{
          color: theme.colors.secondary,
          fontFamily: theme.fonts.body,
        }}
      >
        {label}
      </p>

      <h3
        className="text-2xl font-medium leading-tight tracking-[-0.02em] sm:text-3xl"
        style={{
          color: theme.colors.text,
          fontFamily: theme.fonts.heading,
        }}
      >
        {name}
      </h3>

      {parents && (
        <p
          className="mt-2 max-w-xs text-xs leading-relaxed sm:text-sm"
          style={{
            color: theme.colors.textMuted,
            fontFamily: theme.fonts.body,
          }}
        >
          {parents}
        </p>
      )}
    </motion.div>
  );
}

export function CoupleSection({
  invitation,
  theme,
  studio,
}: CoupleSectionProps) {
  return (
    <section
      className="px-6 py-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <motion.div
        className="mx-auto max-w-xl"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="mb-10 text-center">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.24em]"
            style={{
              color: theme.colors.secondary,
              fontFamily: theme.fonts.body,
            }}
          >
            Mempelai Berbahagia
          </p>
        </div>

        <div className={studio ? 'grid grid-cols-1 gap-10' : 'grid grid-cols-1 gap-8'}>
          <PersonCard
            studio={studio}
            name={invitation.groomName}
            parents={
              invitation.groomParents
                ? `Putra dari ${invitation.groomParents}`
                : undefined
            }
            photo={invitation.groomPhoto}
            label="Mempelai Pria"
            theme={theme}
            delay={0}
            from="left"
          />

          <div
            aria-hidden="true"
            className="flex items-center justify-center gap-4"
          >
            <span
              className="h-px w-12"
              style={{ backgroundColor: alpha(theme.colors.secondary, '65') }}
            />
            <span
              className="text-4xl leading-none"
              style={{
                color: theme.colors.secondary,
                fontFamily: theme.fonts.script,
              }}
            >
              &amp;
            </span>
            <span
              className="h-px w-12"
              style={{ backgroundColor: alpha(theme.colors.secondary, '65') }}
            />
          </div>

          <PersonCard
            studio={studio}
            name={invitation.brideName}
            parents={
              invitation.brideParents
                ? `Putri dari ${invitation.brideParents}`
                : undefined
            }
            photo={invitation.bridePhoto}
            label="Mempelai Wanita"
            theme={theme}
            delay={0.15}
            from="right"
          />
        </div>
      </motion.div>
    </section>
  );
}
