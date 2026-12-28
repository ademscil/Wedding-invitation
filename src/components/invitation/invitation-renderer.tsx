'use client';

import type { CSSProperties } from 'react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { Calendar, MousePointerClick } from 'lucide-react';
import { readDesign } from '@/lib/studio';
import { StudioInvitation } from '@/components/studio/invitation';
import type { TemplateProps } from '@/templates/types';
import { getTemplate, getTemplateTheme } from '@/templates/registry';
import {
  coupleNames,
  coupleInitials,
  parseGalleryImages,
  parseSettings,
} from '@/lib/invitation-data';
import {
  alpha,
  isDarkSurface,
  resolveTemplateTheme,
} from './sections/editorial-helpers';
import { InvitationWatermark } from './watermark';

type InvitationRendererProps = TemplateProps & {
  /** Set by the server from the owner's plan; not user-controllable. */
  showWatermark?: boolean;
  isDraftPreview?: boolean;
};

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
  const baseTheme = getTemplateTheme(componentName);
  const theme = resolveTemplateTheme(
    baseTheme,
    parseSettings(invitation.settings)
  );
  const dark = isDarkSurface(theme.colors.background);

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
          <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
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
            className="fixed left-3 top-3 z-[100] rounded-full bg-[#172f28]/90 px-4 py-2 text-xs font-semibold text-[#fffaf0] shadow-md backdrop-blur-sm"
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
            invitation={invitation}
            guestName={guestName}
            personalLink={personalLink}
            existingRsvp={existingRsvp}
            isPreview={isPreview}
            theme={theme}
            design={design}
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
   * a second time would just shrink the design further.
   */
  if (isPreview) return template;

  const stageStyle = {
    '--wi-stage-bg': theme.colors.background,
    '--wi-stage-glow': alpha(theme.colors.secondary, dark ? '22' : '2c'),
    '--wi-stage-edge': alpha(theme.colors.secondary, dark ? '45' : '55'),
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
            className="h-full w-full scale-110 object-cover opacity-20 blur-3xl motion-reduce:hidden"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at center, transparent 28%, ${theme.colors.background} 86%)`,
            }}
          />
        </div>
      )}

      {/* Desktop Left Showcase Pane */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed left-8 top-1/2 z-20 hidden max-w-[270px] -translate-y-1/2 flex-col space-y-5 text-left lg:flex xl:left-14 xl:max-w-xs"
        style={{ color: theme.colors.text }}
      >
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm"
          style={{
            borderColor: alpha(theme.colors.secondary, '70'),
            backgroundColor: alpha(theme.colors.secondary, '18'),
            color: theme.colors.primary,
          }}
        >
          <span
            className="text-xl tracking-widest"
            style={{ fontFamily: theme.fonts.heading }}
          >
            {initials}
          </span>
        </div>

        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.28em]"
            style={{ color: theme.colors.secondary }}
          >
            The Wedding Of
          </p>
          <p
            className="mt-2 text-3xl font-medium leading-tight tracking-[-0.02em] xl:text-4xl"
            style={{
              fontFamily: theme.fonts.heading,
              color: theme.colors.text,
            }}
          >
            {couple}
          </p>
        </div>

        {formattedDate && (
          <div
            className="flex items-center gap-2 text-xs xl:text-sm"
            style={{ color: theme.colors.textMuted }}
          >
            <Calendar
              className="h-4 w-4 shrink-0"
              style={{ color: theme.colors.secondary }}
            />
            <span>{formattedDate}</span>
          </div>
        )}

        {invitation.quote && (
          <blockquote
            className="line-clamp-3 border-l-2 pl-3 text-xs italic leading-relaxed opacity-80"
            style={{
              borderColor: alpha(theme.colors.secondary, '80'),
              color: theme.colors.textMuted,
            }}
          >
            &ldquo;{invitation.quote}&rdquo;
          </blockquote>
        )}

        <div
          className="flex items-center gap-2 pt-2 text-xs font-medium opacity-75"
          style={{ color: theme.colors.textMuted }}
        >
          <MousePointerClick
            className="h-4 w-4 shrink-0"
            style={{ color: theme.colors.primary }}
          />
          <span>Gulir kartu untuk membaca undangan</span>
        </div>
      </aside>

      {/* Desktop Right Info Card */}
      <aside
        aria-hidden="true"
        className="pointer-events-none fixed right-8 top-1/2 z-20 hidden max-w-[230px] -translate-y-1/2 flex-col items-end space-y-3 text-right xl:right-14 xl:flex"
        style={{ color: theme.colors.textMuted }}
      >
        <div
          className="space-y-1 rounded-2xl border px-4 py-3 text-xs shadow-sm backdrop-blur-md"
          style={{
            borderColor: alpha(theme.colors.secondary, '40'),
            backgroundColor: alpha(theme.colors.background, dark ? 'b3' : 'd9'),
          }}
        >
          <p className="font-semibold" style={{ color: theme.colors.primary }}>
            {invitation.template?.name || 'Undangan Digital'}
          </p>
          <p className="text-[11px] leading-relaxed opacity-80">
            Dipersiapkan khusus untuk momen istimewa kedua mempelai
          </p>
        </div>
      </aside>

      {/* Draft Preview Bar */}
      {isDraftPreview && (
        <div className="fixed inset-x-0 top-0 z-[100] flex items-center justify-between gap-3 bg-[#172f28]/95 px-4 py-2 text-xs font-medium text-[#fffaf0] shadow-md backdrop-blur-sm">
          <span>Mode Pratinjau (Draf) — Undangan ini belum dipublikasikan</span>
          <a
            href={`/dashboard/invitations/${invitation.id}`}
            className="shrink-0 rounded-full bg-[#e4bd80] px-3 py-1 text-xs font-semibold text-[#172f28] transition-colors hover:bg-[#edd09d]"
          >
            Kembali ke Editor
          </a>
        </div>
      )}

      {/* Central Invitation Column */}
      <main
        className={`wi-canvas ${
          isDraftPreview ? 'pt-9' : ''
        } lg:my-8 lg:overflow-hidden lg:rounded-[34px]`}
        style={{
          borderColor: alpha(theme.colors.secondary, '45'),
        }}
      >
        {template}
      </main>

      {showWatermark && <InvitationWatermark />}
    </div>
  );
}
