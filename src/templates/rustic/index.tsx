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

export const rusticTheme: TemplateTheme = {
  colors: {
    primary: '#5C4033',
    secondary: '#A68362',
    accent: '#7D9263',
    background: '#FBF6EE',
    text: '#3B2A1E',
    textMuted: '#7A634C',
  },
  fonts: {
    heading: 'var(--font-playfair), serif',
    body: 'var(--font-jakarta), sans-serif',
    script: 'var(--font-great-vibes), cursive',
  },
};

export function RusticTemplate({
  invitation,
  guestName,
  personalLink,
  existingRsvp,
  isPreview,
}: TemplateProps) {
  const settings = parseSettings(invitation.settings);
  const [isOpened, setIsOpened] = useState(isPreview || false);
  const theme = resolveTemplateTheme(rusticTheme, settings);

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
          theme={theme}
          guestName={guestName}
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
          eyebrow="Rustic Garden"
          title="Merayakan kebersamaan"
          subtitle="Di bawah langit hangat dan doa terbaik, kami mengundang Anda untuk merayakan hari pernikahan kami."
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
        <InvitationClosingSection invitation={invitation} theme={theme} />
      </div>
    </div>
  );
}
