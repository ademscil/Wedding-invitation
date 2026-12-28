'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Share2, Copy, Check, MessageCircle } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import { trackEvent } from '@/lib/public-api';
import { coupleNames } from '@/lib/invitation-data';
import { useReducedMotion } from '../motion';
import { alpha, contrastInk } from './editorial-helpers';

interface ShareSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
}

export function ShareSection({ invitation, theme }: ShareSectionProps) {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const btnInk = contrastInk(theme.colors.primary);
  const couple = coupleNames(invitation);

  const publicUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/${invitation.slug}`
      : `/${invitation.slug}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      trackEvent(invitation.slug, 'SHARE', { method: 'copy' });
    } catch {
      window.prompt('Salin tautan undangan', publicUrl);
    }
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `Undangan pernikahan ${couple}\n${publicUrl}`
    );
    trackEvent(invitation.slug, 'SHARE', { method: 'whatsapp' });
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return handleCopy();
    try {
      await navigator.share({
        title: `Undangan Pernikahan ${couple}`,
        text: `Kami mengundang Anda ke pernikahan ${couple}`,
        url: publicUrl,
      });
      trackEvent(invitation.slug, 'SHARE', { method: 'native' });
    } catch {
      // Guest dismissed share sheet.
    }
  };

  const buttonStyle = {
    borderColor: alpha(theme.colors.secondary, '70'),
    color: theme.colors.text,
    fontFamily: theme.fonts.body,
  };

  return (
    <section
      className="px-6 py-16"
      style={{ backgroundColor: theme.colors.background }}
    >
      <motion.div
        className="mx-auto max-w-md rounded-[24px] border p-7 text-center"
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
          className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full"
          style={{ backgroundColor: alpha(theme.colors.primary, '18') }}
        >
          <Share2
            size={20}
            aria-hidden="true"
            style={{ color: theme.colors.primary }}
          />
        </div>

        <h2
          className="text-2xl font-medium sm:text-3xl"
          style={{ color: theme.colors.text, fontFamily: theme.fonts.heading }}
        >
          Bagikan Undangan
        </h2>
        <p
          className="mt-2 text-xs leading-relaxed sm:text-sm"
          style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.body }}
        >
          Bantu sebarkan kabar bahagia ini kepada kerabat lainnya
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-80"
            style={buttonStyle}
          >
            <MessageCircle size={14} aria-hidden="true" />
            WhatsApp
          </button>

          <button
            type="button"
            onClick={handleCopy}
            aria-live="polite"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-80"
            style={{
              ...buttonStyle,
              ...(copied && {
                borderColor: theme.colors.primary,
                color: theme.colors.primary,
              }),
            }}
          >
            {copied ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
            {copied ? 'Tersalin' : 'Salin Link'}
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-90"
            style={{
              backgroundColor: theme.colors.primary,
              color: btnInk,
              fontFamily: theme.fonts.body,
            }}
          >
            <Share2 size={14} aria-hidden="true" />
            Bagikan
          </button>
        </div>
      </motion.div>
    </section>
  );
}
