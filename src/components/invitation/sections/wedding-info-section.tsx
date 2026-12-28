'use client';

import { motion } from 'framer-motion';
import { Shirt, Video, PlayCircle } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import { parseSettings, isSectionVisible } from '@/lib/invitation-data';
import { trackEvent } from '@/lib/public-api';
import { toYouTubeEmbed } from '@/lib/video';
import { useReducedMotion } from '../motion';
import { alpha, contrastInk } from './editorial-helpers';

interface WeddingInfoSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
}

export function WeddingInfoSection({
  invitation,
  theme,
}: WeddingInfoSectionProps) {
  const reduced = useReducedMotion();
  const settings = parseSettings(invitation.settings);
  const btnInk = contrastInk(theme.colors.primary);

  const showDressCode =
    isSectionVisible(settings, 'showDressCode') && Boolean(invitation.dressCode);
  const showStreaming =
    isSectionVisible(settings, 'showStreaming') &&
    Boolean(invitation.streamingUrl);

  const streamEmbed = invitation.streamingUrl
    ? toYouTubeEmbed(invitation.streamingUrl)
    : null;

  if (!showDressCode && !showStreaming) return null;

  return (
    <section
      className="px-6 py-16"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="mx-auto max-w-md space-y-6">
        {showDressCode && (
          <motion.article
            className="rounded-[24px] border p-6 text-center"
            style={{
              borderColor: alpha(theme.colors.secondary, '45'),
              backgroundColor: alpha(theme.colors.secondary, '0c'),
            }}
            initial={reduced ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <div
              className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: alpha(theme.colors.primary, '18') }}
            >
              <Shirt
                size={20}
                aria-hidden="true"
                style={{ color: theme.colors.primary }}
              />
            </div>
            <h2
              className="text-2xl font-medium"
              style={{
                color: theme.colors.text,
                fontFamily: theme.fonts.heading,
              }}
            >
              Dress Code
            </h2>
            <p
              className="mt-2 text-sm leading-relaxed"
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.fonts.body,
              }}
            >
              {invitation.dressCode}
            </p>
          </motion.article>
        )}

        {showStreaming && (
          <motion.article
            className="rounded-[24px] border p-6 text-center"
            style={{
              borderColor: alpha(theme.colors.secondary, '45'),
              backgroundColor: alpha(theme.colors.secondary, '0c'),
            }}
            initial={reduced ? undefined : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.08 }}
          >
            <div
              className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: alpha(theme.colors.primary, '18') }}
            >
              <Video
                size={20}
                aria-hidden="true"
                style={{ color: theme.colors.primary }}
              />
            </div>
            <h2
              className="text-2xl font-medium"
              style={{
                color: theme.colors.text,
                fontFamily: theme.fonts.heading,
              }}
            >
              Live Streaming
            </h2>
            <p
              className="mb-5 mt-2 text-sm leading-relaxed"
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.fonts.body,
              }}
            >
              Bagi yang berhalangan hadir, acara dapat disaksikan secara daring.
            </p>

            {streamEmbed ? (
              <div
                className="overflow-hidden rounded-2xl border"
                style={{ borderColor: alpha(theme.colors.secondary, '45') }}
              >
                <div className="relative aspect-video w-full">
                  <iframe
                    src={streamEmbed}
                    title="Live streaming pernikahan"
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </div>
            ) : (
              <a
                href={invitation.streamingUrl ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent(invitation.slug, 'SHARE', { method: 'streaming' })
                }
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: theme.colors.primary,
                  color: btnInk,
                }}
              >
                <PlayCircle size={16} aria-hidden="true" />
                Tonton Live Streaming
              </a>
            )}
          </motion.article>
        )}
      </div>
    </section>
  );
}
