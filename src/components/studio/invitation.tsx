'use client';
import { useState, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { MailOpen } from 'lucide-react';
import type { TemplateProps, TemplateTheme } from '@/templates/types';
import { parseSettings } from '@/lib/invitation-data';
import { type Design, type Details, type Section } from '@/lib/studio';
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

type Props = TemplateProps & { design: Design; theme: TemplateTheme };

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
        'absolute inset-x-0 bottom-[8%] flex flex-col items-center gap-2 ' +
        (!onOpen ? 'pointer-events-none' : '')
      }
    >
      {guestName && (
        <span
          style={{ fontSize: '3.5cqw' }}
          className="max-w-[88%] break-words rounded-lg bg-black/60 px-3 py-1.5 text-center text-white"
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
          fontSize: '3.6cqw',
          padding: '3.4cqw 6cqw',
        }}
        className="flex max-w-[90%] items-center gap-2 rounded-full font-semibold shadow-md transition-transform enabled:hover:scale-105"
      >
        <MailOpen size="4cqw" className="shrink-0" />
        <span className="break-all">{design.button || 'Buka Undangan'}</span>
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
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: design.primary ?? base.colors.primary,
      secondary: design.secondary ?? base.colors.secondary,
    },
    fonts: { ...base.fonts, heading: families[design.heading] },
  };
  const props = { invitation, theme };
  const blocks: Record<Section, ReactNode> = {
    quote: invitation.quote && (
      <blockquote
        className="px-8 py-16 text-center text-xl italic leading-relaxed"
        style={{ fontFamily: theme.fonts.heading }}
      >
        “{invitation.quote}”
      </blockquote>
    ),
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
  const { design, theme, invitation, guestName, isPreview } = props;
  const [opened, setOpened] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const details: Details = { ...invitation, guestName };
  const settings = parseSettings(invitation.settings);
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
          <Board page={design.closing} details={details} play />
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
