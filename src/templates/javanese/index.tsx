'use client';

import { useState } from 'react';
import type { TemplateProps, TemplateTheme } from '../types';
import { parseSettings } from '@/lib/invitation-data';
import { CoverSection } from '@/components/invitation/sections/cover-section';
import { CoupleSection } from '@/components/invitation/sections/couple-section';
import { EventsSection } from '@/components/invitation/sections/events-section';
import { CountdownSection } from '@/components/invitation/sections/countdown-section';
import { LoveStorySection } from '@/components/invitation/sections/love-story-section';
import { GallerySection } from '@/components/invitation/sections/gallery-section';
import { VideoSection } from '@/components/invitation/sections/video-section';
import { RsvpSection } from '@/components/invitation/sections/rsvp-section';
import { GiftSection } from '@/components/invitation/sections/gift-section';
import { WishesSection } from '@/components/invitation/sections/wishes-section';
import { ShareSection } from '@/components/invitation/sections/share-section';
import { WeddingInfoSection } from '@/components/invitation/sections/wedding-info-section';
import { InvitationClosingSection } from '@/components/invitation/sections/invitation-closing-section';
import { MusicPlayer } from '@/components/invitation/sections/music-player';
import {
  ClassicEditorialHero,
  ClassicQuoteCard,
  ClassicDivider,
} from '@/components/invitation/sections/editorial-frame';
import { resolveTemplateTheme } from '@/components/invitation/sections/editorial-helpers';
import { Ambience } from '@/components/invitation/motion';

export const javaneseTheme: TemplateTheme = {
  colors: {
    primary: '#5C351B',
    secondary: '#B98E39',
    accent: '#8B5A2B',
    background: '#FAF5E9',
    text: '#362011',
    textMuted: '#755638',
  },
  fonts: {
    heading: 'var(--font-playfair), serif',
    body: 'var(--font-jakarta), sans-serif',
    script: 'var(--font-great-vibes), cursive',
  },
};

export function JavaneseTemplate({
  invitation,
  guestName,
  personalLink,
  existingRsvp,
  isPreview,
}: TemplateProps) {
  const settings = parseSettings(invitation.settings);
  const [isOpened, setIsOpened] = useState(isPreview || false);
  const theme = resolveTemplateTheme(javaneseTheme, settings);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
      }}
    >
      <Ambience theme={theme} particle="leaf" />
      {!isPreview && (
        <CoverSection
          invitation={invitation}
          guestName={guestName}
          theme={theme}
          onOpen={() => setIsOpened(true)}
          particle="leaf"
          backdropSrc="/studio/taman.webp"
        />
      )}

      {settings.musicUrl && (
        <MusicPlayer
          musicUrl={settings.musicUrl}
          theme={theme}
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
          theme={theme}
          eyebrow="Assalamu'alaikum Wr. Wb."
          title="Pawiwahan Suci"
          subtitle="Dengan memohon ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri serta memberikan doa restu pada hari bahagia kami."
          backdropSrc="/studio/taman.webp"
          showButterfly
        />

        {invitation.quote && (
          <ClassicQuoteCard quote={invitation.quote} theme={theme} />
        )}

        <CoupleSection invitation={invitation} theme={theme} />
        <ClassicDivider theme={theme} />
        <EventsSection invitation={invitation} theme={theme} />
        <ClassicDivider theme={theme} />

        {settings.showCountdown !== false && (
          <CountdownSection invitation={invitation} theme={theme} />
        )}

        {settings.showLoveStory !== false && (
          <LoveStorySection invitation={invitation} theme={theme} />
        )}

        {settings.showGallery !== false && (
          <GallerySection invitation={invitation} theme={theme} />
        )}

        <VideoSection invitation={invitation} theme={theme} />

        {settings.showRsvp !== false && (
          <RsvpSection
            invitation={invitation}
            theme={theme}
            guestName={guestName}
            personalLink={personalLink}
            existingRsvp={existingRsvp}
          />
        )}

        {settings.showGift !== false && (
          <GiftSection invitation={invitation} theme={theme} />
        )}

        {settings.showGuestbook !== false && (
          <WishesSection
            invitation={invitation}
            theme={theme}
            guestName={guestName}
          />
        )}

        <WeddingInfoSection invitation={invitation} theme={theme} />
        <ShareSection invitation={invitation} theme={theme} />
        <InvitationClosingSection
          invitation={invitation}
          theme={theme}
          greeting="Wassalamu'alaikum Warahmatullahi Wabarakatuh"
        />
      </div>
    </div>
  );
}
