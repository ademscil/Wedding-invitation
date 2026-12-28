'use client';

import { useState, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { MailOpen, Calendar, Clock, MapPin } from 'lucide-react';
import type { TemplateProps, TemplateTheme } from '@/templates/types';
import {
  parseSettings,
  parseEvents,
  buildCalendarUrl,
  coupleNames,
} from '@/lib/invitation-data';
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
import { alpha, contrastInk, isDarkSurface } from '../invitation/sections/editorial-helpers';
import { SectionHeading, useReducedMotion } from '../invitation/motion';

type Props = TemplateProps & { design: Design; theme: TemplateTheme };

/**
 * Derive a cohesive body theme directly from the chosen Studio collection so
 * a light watercolor cover (e.g. Taman Jawa) flows seamlessly into a matching
 * watercolor body and closing page — never flipping into an unrelated palette.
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
      textMuted: alpha(col.ink, dark ? 'bd' : 'a8'),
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
  const styleVariant = design.buttonStyle ?? 'solid';
  const bottomPct = design.buttonY ?? 6;
  const buttonStyleObj =
    styleVariant === 'outline'
      ? {
          color: design.buttonColor,
          background: 'rgba(255,255,255,0.22)',
          border: `1.5px solid ${design.buttonColor}`,
          backdropFilter: 'blur(6px)',
        }
      : styleVariant === 'glass'
        ? {
            color: design.buttonText,
            background: alpha(design.buttonColor, 'b8'),
            border: `1px solid ${alpha(design.buttonText, '45')}`,
            backdropFilter: 'blur(10px)',
          }
        : {
            color: design.buttonText,
            background: design.buttonColor,
          };

  return (
    <div
      style={{ bottom: `${bottomPct}%` }}
      className={
        'absolute inset-x-0 flex flex-col items-center gap-2 ' +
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
          ...buttonStyleObj,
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

function TimelineEventsSection({
  invitation,
  theme,
}: {
  invitation: Props['invitation'];
  theme: TemplateTheme;
}) {
  const events = parseEvents(invitation.events);
  const couple = coupleNames(invitation);
  const btnInk = contrastInk(theme.colors.primary);

  if (events.length === 0) return null;

  return (
    <section
      className="px-6 py-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="mx-auto max-w-xl">
        <SectionHeading
          title="Acara Pernikahan"
          subtitle="Rangkaian acara yang akan diselenggarakan"
          theme={theme}
        />
        <ol
          className="relative space-y-8 border-l pl-6"
          style={{ borderColor: alpha(theme.colors.secondary, '55') }}
        >
          {events.map((event) => {
            const parsedDate = event.date ? new Date(event.date) : null;
            const formattedDate =
              parsedDate && !Number.isNaN(parsedDate.getTime())
                ? format(parsedDate, 'EEEE, d MMMM yyyy', { locale: idLocale })
                : event.date;
            const calendarUrl = buildCalendarUrl(event, couple);

            return (
              <li key={event.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full border-2"
                  style={{
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.secondary,
                  }}
                />
                <div
                  className="rounded-2xl border p-5"
                  style={{
                    borderColor: alpha(theme.colors.secondary, '45'),
                    backgroundColor: alpha(theme.colors.secondary, '0a'),
                  }}
                >
                  <h3
                    className="text-xl font-medium"
                    style={{
                      color: theme.colors.primary,
                      fontFamily: theme.fonts.heading,
                    }}
                  >
                    {event.name}
                  </h3>
                  <div className="mt-2.5 space-y-1.5 text-sm">
                    <p
                      className="flex items-center gap-2 font-medium tabular-nums"
                      style={{ color: theme.colors.text }}
                    >
                      <Calendar size={14} aria-hidden="true" style={{ color: theme.colors.secondary }} />
                      {formattedDate}
                    </p>
                    <p
                      className="flex items-center gap-2 tabular-nums"
                      style={{ color: theme.colors.textMuted }}
                    >
                      <Clock size={14} aria-hidden="true" style={{ color: theme.colors.secondary }} />
                      {event.startTime}
                      {event.endTime ? ` – ${event.endTime}` : ' – Selesai'}
                    </p>
                    <p
                      className="flex items-start gap-2 pt-1 font-medium"
                      style={{ color: theme.colors.text }}
                    >
                      <MapPin size={14} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: theme.colors.primary }} />
                      <span>
                        {event.venue}
                        {event.address?.trim() ? (
                          <span
                            className="mt-0.5 block text-xs font-normal leading-relaxed"
                            style={{ color: theme.colors.textMuted }}
                          >
                            {event.address}
                          </span>
                        ) : null}
                      </span>
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {event.mapUrl && (
                      <a
                        href={event.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-80"
                        style={{
                          borderColor: alpha(theme.colors.primary, '80'),
                          color: theme.colors.primary,
                        }}
                      >
                        <MapPin size={13} aria-hidden="true" />
                        Maps
                      </a>
                    )}
                    {calendarUrl && (
                      <a
                        href={calendarUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: theme.colors.primary,
                          color: btnInk,
                        }}
                      >
                        <Calendar size={13} aria-hidden="true" />
                        Simpan Tanggal
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** Delicate top watercolor vignette echoing the cover's own wisteria/florals. */
function BotanicalTopWash({
  src,
  background,
}: {
  src?: string;
  background: string;
}) {
  if (!src) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover object-top opacity-55"
      />
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${alpha(background, '80')} 42%, ${background} 96%)`,
        }}
      />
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
  const reduced = useReducedMotion();
  const theme = buildStudioTheme(design, base);
  const props = { invitation, theme };
  const hasButterfly = design.collection === 'taman' || design.collection === 'mawar';

  const blocks: Record<Section, ReactNode> = {
    quote: invitation.quote ? (
      <ClassicQuoteCard quote={invitation.quote} theme={theme} />
    ) : null,
    couple: <CoupleSection {...props} studio />,
    countdown: <CountdownSection {...props} />,
    events:
      design.eventsStyle === 'timeline' ? (
        <TimelineEventsSection invitation={invitation} theme={theme} />
      ) : (
        <EventsSection {...props} />
      ),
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

  const visibleSections = design.order.filter(
    (key) => !design.hidden.includes(key)
  );
  const openingEyebrow = (design.openingEyebrow ?? '').trim();
  const openingTitle = (design.openingTitle ?? '').trim();
  const openingBody = (design.openingBody ?? '').trim();
  const hasOpeningText = Boolean(openingEyebrow || openingTitle || openingBody);
  const extraPages = design.extraPages ?? [];
  const details: Details = { ...invitation, guestName };

  return (
    <div
      style={{
        background: theme.colors.background,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
        overflowWrap: 'anywhere',
      }}
      className="relative overflow-x-clip"
    >
      {/* Subtle watercolor stationery border frame down the folio */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 inset-x-3 border-x opacity-60"
        style={{ borderColor: alpha(theme.colors.secondary, '28') }}
      />

      {/* Watercolor header wash echoing the cover wisteria/florals */}
      <div className="relative overflow-hidden px-6 pb-4 pt-20 text-center">
        <BotanicalTopWash
          src={design.cover.src}
          background={theme.colors.background}
        />

        {hasButterfly && !reduced && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/studio/kupu.webp"
            alt=""
            aria-hidden="true"
            className="wi-float pointer-events-none absolute right-7 top-12 z-10 h-9 w-9 object-contain opacity-90"
          />
        )}

        {hasOpeningText && (
          <div className="relative z-10 mx-auto max-w-sm">
            {openingEyebrow && (
              <p
                className="text-[10px] font-semibold uppercase tracking-[0.3em]"
                style={{ color: theme.colors.secondary }}
              >
                {openingEyebrow}
              </p>
            )}
            {openingTitle && (
              <p
                className="mt-3 text-4xl leading-snug"
                style={{
                  color: theme.colors.primary,
                  fontFamily: theme.fonts.script,
                }}
              >
                {openingTitle}
              </p>
            )}
            {openingBody && (
              <p
                className="mx-auto mt-3 text-xs leading-relaxed sm:text-sm"
                style={{ color: theme.colors.textMuted }}
              >
                {openingBody}
              </p>
            )}
            <ClassicDivider theme={theme} />
          </div>
        )}
      </div>

      {/* Cohesive alternating watercolor section stream */}
      <div className="relative z-10">
        {visibleSections.map((key, idx) => (
          <div
            key={key}
            data-section={key}
            ref={(node) => {
              if (node) node.inert = !!isPreview;
            }}
            className="relative empty:hidden"
            style={
              idx % 2 === 1
                ? {
                    backgroundImage: `radial-gradient(ellipse 80% 60% at 50% 50%, ${alpha(theme.colors.secondary, '10')}, transparent 75%)`,
                  }
                : undefined
            }
          >
            {blocks[key]}
          </div>
        ))}
        {extraPages.map((extra) => (
          <section
            key={extra.id}
            aria-label={extra.title}
            className="relative"
            style={{ background: extra.background }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16"
              style={{
                background: `linear-gradient(180deg, ${theme.colors.background} 0%, transparent 100%)`,
              }}
            />
            <Board page={extra} details={details} play={!isPreview} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16"
              style={{
                background: `linear-gradient(0deg, ${theme.colors.background} 0%, transparent 100%)`,
              }}
            />
          </section>
        ))}
      </div>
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
          {/* Soft gradient seam blending the watercolor body into the Terima Kasih closing board */}
          <div
            className="relative"
            style={{ background: design.closing.background }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24"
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
