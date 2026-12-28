'use client';

import { useState } from 'react';
import type { TemplateProps, TemplateTheme } from '../types';
import { parseSettings } from '@/lib/invitation-data';
import { CoverSection } from '@/components/invitation/sections/cover-section';
import { CoupleSection } from '@/components/invitation/sections/couple-section';
import { TimelineEventsSection } from '@/components/invitation/sections/timeline-events-section';
import { CountdownSection } from '@/components/invitation/sections/countdown-section';
import { LoveStorySection } from '@/components/invitation/sections/love-story-section';
import { GallerySection } from '@/components/invitation/sections/gallery-section';
import { VideoSection } from '@/components/invitation/sections/video-section';
import { RsvpSection } from '@/components/invitation/sections/rsvp-section';
import { GiftSection } from '@/components/invitation/sections/gift-section';
import { WishesSection } from '@/components/invitation/sections/wishes-section';
import { WeddingInfoSection } from '@/components/invitation/sections/wedding-info-section';
import { ShareSection } from '@/components/invitation/sections/share-section';
import { InvitationClosingSection } from '@/components/invitation/sections/invitation-closing-section';
import { MusicPlayer } from '@/components/invitation/sections/music-player';
import {
  ClassicEditorialHero,
  ClassicQuoteCard,
  ClassicDivider,
} from '@/components/invitation/sections/editorial-frame';
import { resolveTemplateTheme } from '@/components/invitation/sections/editorial-helpers';
import { Ambience } from '@/components/invitation/motion';

export const theme: TemplateTheme = {
  colors: {
    primary: '#D4B06A',
    secondary: '#E4C888',
    accent: '#A9833D',
    background: '#111E33',
    text: '#FAF2E1',
    textMuted: '#C5BFA8',
  },
  fonts: {
    heading: 'var(--font-playfair), serif',
    body: 'var(--font-jakarta), sans-serif',
    script: 'var(--font-great-vibes), cursive',
  },
};

export function RoyalGoldTemplate({
  invitation,
  guestName,
  personalLink,
  existingRsvp,
  isPreview,
}: TemplateProps) {
  const settings = parseSettings(invitation.settings);
  const [isOpened, setIsOpened] = useState(isPreview || false);
  const resolvedTheme = resolveTemplateTheme(theme, settings);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: resolvedTheme.colors.background,
        color: resolvedTheme.colors.text,
        fontFamily: resolvedTheme.fonts.body,
      }}
    >
      <Ambience theme={resolvedTheme} particle="sparkle" />
      {!isPreview && (
        <CoverSection
          invitation={invitation}
          guestName={guestName}
          theme={resolvedTheme}
          onOpen={() => setIsOpened(true)}
          particle="sparkle"
          backdropSrc="/studio/malam.webp"
        />
      )}

      {settings.musicUrl && (
        <MusicPlayer
          musicUrl={settings.musicUrl}
          theme={resolvedTheme}
          autoPlayOnOpen={isOpened}
          invitationSlug={invitation.slug}
        />
      )}

      <div
        className={`transition-opacity duration-1000 ${
          isOpened ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <ClassicEditorialHero
          theme={resolvedTheme}
          eyebrow="Royal Gold Collection"
          title="Dengan penuh kemuliaan"
          subtitle="Dengan segala kerendahan hati, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada pernikahan kami."
          backdropSrc="/studio/malam.webp"
        />

        {invitation.quote && (
          <ClassicQuoteCard quote={invitation.quote} theme={resolvedTheme} />
        )}

        <CoupleSection invitation={invitation} theme={resolvedTheme} />
        <ClassicDivider theme={resolvedTheme} />
        <TimelineEventsSection invitation={invitation} theme={resolvedTheme} />
        <ClassicDivider theme={resolvedTheme} />

        {settings.showCountdown !== false && (
          <CountdownSection invitation={invitation} theme={resolvedTheme} />
        )}

        {settings.showLoveStory !== false && (
          <LoveStorySection invitation={invitation} theme={resolvedTheme} />
        )}

        {settings.showGallery !== false && (
          <GallerySection invitation={invitation} theme={resolvedTheme} />
        )}

        <VideoSection invitation={invitation} theme={resolvedTheme} />

        {settings.showRsvp !== false && (
          <RsvpSection
            invitation={invitation}
            theme={resolvedTheme}
            guestName={guestName}
            personalLink={personalLink}
            existingRsvp={existingRsvp}
          />
        )}

        {settings.showGift !== false && (
          <GiftSection invitation={invitation} theme={resolvedTheme} />
        )}

        {settings.showGuestbook !== false && (
          <WishesSection
            invitation={invitation}
            theme={resolvedTheme}
            guestName={guestName}
          />
        )}

        <WeddingInfoSection invitation={invitation} theme={resolvedTheme} />
        <ShareSection invitation={invitation} theme={resolvedTheme} />
        <InvitationClosingSection invitation={invitation} theme={resolvedTheme} />
      </div>
    </div>
  );
}
