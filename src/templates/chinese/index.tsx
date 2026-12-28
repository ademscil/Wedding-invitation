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

export const chineseTheme: TemplateTheme = {
  colors: {
    primary: '#9E2A2B',
    secondary: '#C99A44',
    accent: '#C44536',
    background: '#FDF7EE',
    text: '#2F1915',
    textMuted: '#7A5044',
  },
  fonts: {
    heading: 'var(--font-playfair), serif',
    body: 'var(--font-jakarta), sans-serif',
    script: 'var(--font-great-vibes), cursive',
  },
};

function DoubleHappiness({ color }: { color: string }) {
  return (
    <span
      className="text-xl font-semibold leading-none"
      style={{ color }}
      aria-hidden="true"
    >
      囍
    </span>
  );
}

export function ChineseTemplate({
  invitation,
  guestName,
  personalLink,
  existingRsvp,
  isPreview,
}: TemplateProps) {
  const settings = parseSettings(invitation.settings);
  const [isOpened, setIsOpened] = useState(isPreview || false);
  const theme = resolveTemplateTheme(chineseTheme, settings);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
      }}
    >
      <Ambience theme={theme} particle="petal" />
      {!isPreview && (
        <CoverSection
          invitation={invitation}
          guestName={guestName}
          theme={theme}
          onOpen={() => setIsOpened(true)}
          particle="petal"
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
          eyebrow="百年好合 · 永浴愛河"
          title="Kebahagiaan Ganda"
          subtitle="Dengan penuh syukur dan sukacita, kami mengundang keluarga serta sahabat untuk merayakan hari pernikahan kami."
        >
          <div className="pt-2">
            <span
              aria-hidden="true"
              className="inline-flex h-14 w-14 items-center justify-center rounded-full border text-2xl font-bold"
              style={{
                borderColor: theme.colors.secondary,
                color: theme.colors.primary,
              }}
            >
              囍
            </span>
          </div>
        </ClassicEditorialHero>

        {invitation.quote && (
          <ClassicQuoteCard quote={invitation.quote} theme={theme} />
        )}

        <CoupleSection invitation={invitation} theme={theme} />
        <ClassicDivider
          theme={theme}
          symbol={<DoubleHappiness color={theme.colors.primary} />}
        />
        <EventsSection invitation={invitation} theme={theme} />
        <ClassicDivider
          theme={theme}
          symbol={<DoubleHappiness color={theme.colors.primary} />}
        />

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
          greeting="囍 Selamanya Bersama 囍"
        />
      </div>
    </div>
  );
}
