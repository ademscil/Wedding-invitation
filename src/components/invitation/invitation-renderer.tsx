'use client';

import { readDesign } from '@/lib/studio';
import { StudioInvitation } from '@/components/studio/invitation';
import type { CSSProperties } from 'react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Calendar, MousePointerClick, Heart } from 'lucide-react';
import type { TemplateProps } from '@/templates/types';
import { getTemplate, getTemplateTheme } from '@/templates/registry';
import {
  coupleNames,
  coupleInitials,
  parseGalleryImages,
} from '@/lib/invitation-data';
import { InvitationWatermark } from './watermark';

type InvitationRendererProps = TemplateProps & {
  /** Set by the server from the owner's plan; not user-controllable. */
  showWatermark?: boolean;
  isDraftPreview?: boolean;
};

/** Hex colour plus an alpha suffix, guarding against a malformed theme value. */
function alpha(hex: string, suffix: string): string {
  return /^#[0-9a-f]{6}$/i.test(hex) ? `${hex}${suffix}` : hex;
}

export function InvitationRenderer({
  invitation,
  guestName,
  personalLink,
  existingRsvp,
  isPreview,
  showWatermark,
  isDraftPreview,
}: InvitationRendererProps) {
  const componentName = invitation.template?.componentName || 'elegant';
  const TemplateComponent = getTemplate(componentName);
  const theme = getTemplateTheme(componentName);

  const couple = coupleNames(invitation);
  const initials = coupleInitials(invitation);
  const gallery = parseGalleryImages(invitation.galleryImages);
  const ambientPhoto =
    invitation.bridePhoto || invitation.groomPhoto || gallery[0]?.url;

  const formattedDate = invitation.weddingDate
    ? format(new Date(invitation.weddingDate), 'EEEE, d MMMM yyyy', {
        locale: localeId,
      })
    : null;

  const design = readDesign(invitation.settings);
  if (design) {
    return (
      <div
        style={{ background: design.cover.background }}
        className="relative isolate min-h-[100svh]"
      >
        {design.cover.src && (
          <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              referrerPolicy="no-referrer"
              src={design.cover.src}
              className="h-full w-full scale-110 object-cover opacity-35 blur-3xl motion-reduce:hidden"
            />
          </div>
        )}
        {isDraftPreview && (
          <a
            className="fixed left-2 top-2 z-[100] rounded-full bg-black/70 px-4 py-2 text-xs text-white"
            href={`/dashboard/invitations/${invitation.id}`}
          >
            Draf · Kembali ke editor
          </a>
        )}
        <main
          className="mx-auto max-w-[460px] shadow-2xl"
          style={{ background: design.cover.background }}
        >
          <StudioInvitation
            {...{
              invitation,
              guestName,
              personalLink,
              existingRsvp,
              isPreview,
              theme,
              design,
            }}
          />
        </main>
        {showWatermark && <InvitationWatermark />}
      </div>
    );
  }

  const template = (
    <TemplateComponent
      invitation={invitation}
      guestName={guestName}
      personalLink={personalLink}
      existingRsvp={existingRsvp}
      isPreview={isPreview}
    />
  );

  /*
   * The preview pane inside the dashboard is already a narrow box; framing it
   * a second time would just shrink the design further, so the stage is only
   * used for the public page.
   */
  if (isPreview) return template;

  const stageStyle = {
    '--wi-stage-bg': theme.colors.background,
    '--wi-stage-glow': alpha(theme.colors.secondary, '2a'),
    '--wi-stage-edge': alpha(theme.colors.secondary, '33'),
  } as CSSProperties;

  return (
    <div
      className="wi-stage relative min-h-screen overflow-x-hidden"
      style={stageStyle}
    >
      {/* Desktop Ambient Background Photo */}
      {ambientPhoto && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 hidden overflow-hidden lg:block"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={ambientPhoto}
            alt=""
            className="h-full w-full scale-110 transform object-cover opacity-15 blur-3xl filter"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at center, transparent 30%, ${theme.colors.background} 85%)`,
            }}
          />
        </div>
      )}

      {/* Desktop Left Showcase Pane (Screens >= 1024px) */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed left-8 top-1/2 z-20 hidden max-w-[280px] -translate-y-1/2 flex-col space-y-6 text-left lg:flex xl:left-14 xl:max-w-xs"
        style={{ color: theme.colors.text }}
      >
        {/* Monogram Seal */}
        <div
          className="flex h-16 w-16 items-center justify-center rounded-2xl border shadow-lg backdrop-blur-md"
          style={{
            borderColor: theme.colors.secondary + '50',
            backgroundColor: theme.colors.secondary + '18',
            color: theme.colors.primary,
          }}
        >
          <span
            className="font-serif text-2xl tracking-widest"
            style={{ fontFamily: theme.fonts.heading }}
          >
            {initials}
          </span>
        </div>

        <div>
          <p
            className="text-xs font-medium uppercase tracking-[0.3em]"
            style={{ color: theme.colors.secondary }}
          >
            The Wedding Of
          </p>
          <h1
            className="mt-2 text-3xl font-semibold leading-tight drop-shadow-sm xl:text-4xl"
            style={{
              fontFamily: theme.fonts.heading,
              color: theme.colors.text,
            }}
          >
            {couple}
          </h1>
        </div>

        {formattedDate && (
          <div
            className="flex items-center gap-2.5 text-xs xl:text-sm"
            style={{ color: theme.colors.textMuted }}
          >
            <Calendar size={16} style={{ color: theme.colors.primary }} />
            <span>{formattedDate}</span>
          </div>
        )}

        {invitation.quote && (
          <blockquote
            className="line-clamp-3 border-l-2 pl-3 text-xs italic leading-relaxed opacity-75"
            style={{
              borderColor: theme.colors.primary,
              color: theme.colors.textMuted,
            }}
          >
            &ldquo;{invitation.quote}&rdquo;
          </blockquote>
        )}

        <div
          className="flex items-center gap-2 pt-2 text-xs font-medium opacity-80"
          style={{ color: theme.colors.textMuted }}
        >
          <MousePointerClick
            size={15}
            className="animate-bounce"
            style={{ color: theme.colors.primary }}
          />
          <span>Gulir kartu untuk membaca undangan</span>
        </div>
      </aside>

      {/* Desktop Right Showcase Pane (Screens >= 1280px) */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed right-8 top-1/2 z-20 hidden max-w-xs -translate-y-1/2 flex-col items-end space-y-4 text-right xl:right-14 xl:flex"
        style={{ color: theme.colors.textMuted }}
      >
        <div
          className="space-y-1 rounded-xl border px-4 py-3 text-xs shadow-md backdrop-blur-md"
          style={{
            borderColor: theme.colors.secondary + '30',
            backgroundColor: theme.colors.background + 'B3',
          }}
        >
          <p className="font-semibold" style={{ color: theme.colors.primary }}>
            Undangan Digital Resmi
          </p>
          <p className="text-[11px] opacity-80">
            Dipersiapkan khusus untuk momen istimewa kedua mempelai
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] opacity-60">
          <span>WedInvite Luxury Studio</span>
          <Heart size={11} className="fill-current text-rose-500" />
        </div>
      </aside>

      {/* Draft Preview Bar */}
      {isDraftPreview && (
        <div className="fixed inset-x-0 top-0 z-[100] flex items-center justify-between bg-amber-600/95 px-4 py-2 text-xs font-medium text-white shadow-md backdrop-blur-sm">
          <span>
            Mode Pratinjau (Draft) — Undangan ini belum dipublikasikan
          </span>
          <a
            href={`/dashboard/invitations/${invitation.id}`}
            className="rounded bg-white/20 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/30"
          >
            Kembali ke Editor
          </a>
        </div>
      )}

      {/* The Central Canvas (Smartphone Frame on Desktop, Full-bleed on Mobile) */}
      <div
        className={
          isDraftPreview
            ? 'wi-canvas pt-8 lg:my-8 lg:overflow-hidden lg:rounded-[36px] lg:border lg:border-white/15 lg:shadow-[0_30px_100px_-15px_rgba(0,0,0,0.7)]'
            : 'wi-canvas lg:my-8 lg:overflow-hidden lg:rounded-[36px] lg:border lg:border-white/15 lg:shadow-[0_30px_100px_-15px_rgba(0,0,0,0.7)]'
        }
      >
        {template}
      </div>

      {showWatermark && <InvitationWatermark />}
    </div>
  );
}
