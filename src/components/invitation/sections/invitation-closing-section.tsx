'use client';

import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import { coupleNames, coupleInitials } from '@/lib/invitation-data';
import { APP_NAME } from '@/lib/constants';
import { useReducedMotion } from '../motion';
import { alpha } from './editorial-helpers';

interface InvitationClosingSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
  greeting?: string;
}

export function InvitationClosingSection({
  invitation,
  theme,
  greeting,
}: InvitationClosingSectionProps) {
  const reduced = useReducedMotion();
  const initials = coupleInitials(invitation);
  const names = coupleNames(invitation);

  return (
    <footer
      className="relative overflow-hidden px-6 pb-24 pt-16 text-center"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
      }}
    >
      <div
        aria-hidden="true"
        className="mx-auto mb-12 h-px max-w-xs"
        style={{
          background: `linear-gradient(90deg, transparent, ${alpha(theme.colors.secondary, '75')}, transparent)`,
        }}
      />

      <motion.div
        className="mx-auto max-w-md space-y-6"
        initial={reduced ? undefined : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.75 }}
      >
        <p
          className="text-xs leading-relaxed sm:text-sm"
          style={{
            color: theme.colors.textMuted,
            fontFamily: theme.fonts.body,
          }}
        >
          Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila
          Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu kepada
          kedua mempelai.
        </p>

        {greeting && (
          <p
            className="text-xs font-medium italic sm:text-sm"
            style={{
              color: theme.colors.secondary,
              fontFamily: theme.fonts.body,
            }}
          >
            {greeting}
          </p>
        )}

        <div className="pb-2 pt-3">
          <div
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border shadow-sm"
            style={{
              borderColor: alpha(theme.colors.secondary, '75'),
              backgroundColor: alpha(theme.colors.secondary, '18'),
              color: theme.colors.primary,
            }}
          >
            <span
              className="text-base tracking-[0.18em]"
              style={{ fontFamily: theme.fonts.heading }}
            >
              {initials}
            </span>
          </div>

          <p
            className="text-[10px] font-semibold uppercase tracking-[0.26em]"
            style={{
              color: theme.colors.textMuted,
              fontFamily: theme.fonts.body,
            }}
          >
            Kami yang berbahagia
          </p>

          <p
            className="mt-3 text-3xl leading-tight sm:text-4xl"
            style={{
              color: theme.colors.primary,
              fontFamily: theme.fonts.script,
            }}
          >
            {names}
          </p>
        </div>

        {(invitation.groomParents || invitation.brideParents) && (
          <div
            className="mt-6 space-y-2 border-t pt-5 text-xs"
            style={{
              borderColor: alpha(theme.colors.secondary, '30'),
              color: theme.colors.textMuted,
              fontFamily: theme.fonts.body,
            }}
          >
            {invitation.groomParents && (
              <p>
                <span
                  className="font-semibold"
                  style={{ color: theme.colors.text }}
                >
                  Keluarga Pria:
                </span>{' '}
                {invitation.groomParents}
              </p>
            )}
            {invitation.brideParents && (
              <p>
                <span
                  className="font-semibold"
                  style={{ color: theme.colors.text }}
                >
                  Keluarga Wanita:
                </span>{' '}
                {invitation.brideParents}
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 pt-8 text-[11px] opacity-65">
          <span style={{ color: theme.colors.textMuted }}>Dibuat dengan</span>
          <Heart
            className="h-3 w-3 fill-current"
            aria-hidden="true"
            style={{ color: theme.colors.primary }}
          />
          <span className="font-semibold" style={{ color: theme.colors.text }}>
            {APP_NAME}
          </span>
        </div>
      </motion.div>
    </footer>
  );
}
