'use client';

import { useState, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { MailOpen } from 'lucide-react';
import type { TemplateProps, TemplateTheme } from '@/templates/types';
import { parseSettings } from '@/lib/invitation-data';
import {
  collections,
  type Design,
  type Details,
  type Section,
} from '@/lib/studio';
import { Board, families } from './artboard';
import { CoupleSection } from '../invitation/sections/couple-section';
import { EventsSection } from '../invitation/sections/events-section';
import { CountdownSection } from '../invitation/sections/countdown-section';
import { LoveStorySection } from '../invitation/sections/love-story-section';
import { GallerySection } from '../invitation/sections/gallery-section';
import { VideoSection } from '../invitation/sections/video-section';
import { RsvpSection } from '../invitation/sections/rsvp-section';
import { GiftSection } from '../invitation/sections/gift-section';
import { WishesSection } from '../invitation/sections/wishes-section';
import { ShareSection } from '../invitation/sections/share-section';
import { WeddingInfoSection } from '../invitation/sections/wedding-info-section';
import { MusicPlayer } from '../invitation/sections/music-player';
import {
  ClassicQuoteCard,
  ClassicDivider,
} from '../invitation/sections/editorial-frame';
import { alpha, isDarkSurface } from '../invitation/sections/editorial-helpers';

type Props = TemplateProps & { design: Design; theme: TemplateTheme };

/**
 * Derive a cohesive body theme directly from the chosen Studio collection so
 * a light watercolor cover (e.g. Taman Jawa) never flips abruptly into an
 * unrelated dark-navy body from a previously assigned classic template.
 */
function buildStudioTheme(design: Design, base: TemplateTheme): TemplateTheme {
  const col = collections[design.collection];
  const dark = isDarkSurface(col.paper);
  return {
    ...base,
    colors: {
      primary: design.primary ?? (dark ? col.accent : col.ink),
      secondary: design.secondary ?? col.accent,
      accent: col.accent,
      background: col.paper,
      text: col.ink,
      textMuted: alpha(col.ink, dark ? 'b8' : 'a6'),
    },
    fonts: {
      ...base.fonts,
      heading: families[design.heading],
      body: 'var(--font-jakarta), sans-serif',
      script: 'var(--font-great-vibes), cursive',
    },
  };
}

export function OpenButton({
  design,
  guestName,
  onOpen,
}: {
  design: Design;
  guestName?: string;
  onOpen?: () => void;
}) {
  return (
    <div
      className={
        'absolute inset-x-0 bottom-[6%] flex flex-col items-center gap-2 ' +
        (!onOpen ? 'pointer-events-none' : '')
      }
    >
      {guestName && (
        <span
          style={{ fontSize: '3.4cqw' }}
          className="max-w-[86%] break-words rounded-full bg-black/65 px-4 py-1.5 text-center text-white backdrop-blur-sm"
        >
          Kepada Yth. {guestName}
        </span>
      )}
      <button
        type="button"
        disabled={!onOpen}
        onClick={onOpen}
        style={{
          color: design.buttonText,
          background: design.buttonColor,
          fontSize: '3.5cqw',
          padding: '3.2cqw 6.4cqw',
        }}
        className="flex max-w-[88%] items-center gap-2 rounded-full font-semibold shadow-lg transition-transform enabled:hover:scale-105"
      >
        <MailOpen size="4cqw" className="shrink-0" aria-hidden="true" />
        <span className="break-words">{design.button || 'Buka Undangan'}</span>
      </button>
    </div>
  );
}

export function StudioBody({
  design,
  theme: base,
  invitation,
  personalLink,
  guestName,
  existingRsvp,
  isPreview,
}: Props) {
  const theme = buildStudioTheme(design, base);
  const props = { invitation, theme };

  const blocks: Record<Section, ReactNode> = {
    quote: invitation.quote ? (
      <ClassicQuoteCard quote={invitation.quote} theme={theme} />
    ) : null,
    couple: <CoupleSection {...props} studio />,
    countdown: <CountdownSection {...props} />,
    events: <EventsSection {...props} />,
    info: <WeddingInfoSection {...props} />,
    gallery: <GallerySection {...props} />,
    story: <LoveStorySection {...props} />,
    video: <VideoSection {...props} />,
    gift: <GiftSection {...props} />,
    rsvp: (
      <RsvpSection
        {...props}
        personalLink={personalLink}
        existingRsvp={existingRsvp}
        guestName={guestName}
      />
    ),
    wishes: <WishesSection {...props} guestName={guestName} />,
    share: <ShareSection {...props} />,
  };

  return (
    <div
      style={{
        background: theme.colors.background,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
        overflowWrap: 'anywhere',
      }}
      className="overflow-x-clip"
    >
      {/* Subtle opening band so the body begins with intentional grace */}
      <div className="px-6 pt-12 pb-2 text-center">
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.28em]"
          style={{ color: theme.colors.secondary }}
        >
          {collections[design.collection].label}
        </p>
        <p
          className="mt-2 text-3xl leading-snug"
          style={{ color: theme.colors.primary, fontFamily: theme.fonts.script }}
        >
          Bismillahirrahmanirrahim
        </p>
        <p
          className="mx-auto mt-2 max-w-xs text-xs leading-relaxed"
          style={{ color: theme.colors.textMuted }}
        >
          Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud
          menyelenggarakan pernikahan putra-putri kami.
        </p>
        <ClassicDivider theme={theme} />
      </div>

      {design.order
        .filter((key) => !design.hidden.includes(key))
        .map((key) => (
          <div
            key={key}
            data-section={key}
            ref={(node) => {
              if (node) node.inert = !!isPreview;
            }}
            className="relative empty:hidden"
          >
            {blocks[key]}
          </div>
        ))}
    </div>
  );
}

export function StudioInvitation(props: Props) {
  const { design, theme: base, invitation, guestName, isPreview } = props;
  const [opened, setOpened] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const details: Details = { ...invitation, guestName };
  const settings = parseSettings(invitation.settings);
  const theme = buildStudioTheme(design, base);

  function open() {
    const el = root.current!;
    function finish() {
      setOpened(true);
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else
      gsap.to(el.firstElementChild, {
        duration: 0.45,
        opacity: 0,
        y: -20,
        ease: 'power2.in',
        onComplete: finish,
      });
  }

  return (
    <div ref={root} tabIndex={-1} className="outline-none">
      {!opened ? (
        <div className="grid min-h-[100svh] place-items-center">
          <div className="w-full max-w-[56.25svh]">
            <Board page={design.cover} details={details} play>
              <OpenButton design={design} guestName={guestName} onOpen={open} />
            </Board>
          </div>
        </div>
      ) : (
        <>
          <StudioBody {...props} />
          {/* Soft gradient seam blending the body smoothly into the closing watercolor board */}
          <div className="relative" style={{ background: design.closing.background }}>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-20"
              style={{
                background: `linear-gradient(180deg, ${theme.colors.background} 0%, transparent 100%)`,
              }}
            />
            <Board page={design.closing} details={details} play />
          </div>
          {!isPreview && settings.musicUrl && (
            <MusicPlayer
              theme={theme}
              musicUrl={settings.musicUrl}
              autoPlayOnOpen
              invitationSlug={invitation.slug}
            />
          )}
        </>
      )}
    </div>
  );
}
