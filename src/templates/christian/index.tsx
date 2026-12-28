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

export const christianTheme: TemplateTheme = {
  colors: {
    primary: '#3B5C8C',
    secondary: '#C6A364',
    accent: '#82A6D4',
    background: '#F7F8FC',
    text: '#1B2A44',
    textMuted: '#63718C',
  },
  fonts: {
    heading: 'var(--font-playfair), serif',
    body: 'var(--font-jakarta), sans-serif',
    script: 'var(--font-great-vibes), cursive',
  },
};

function CrossMark({ color }: { color: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2v20M4 10h16"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChristianTemplate({
  invitation,
  guestName,
  personalLink,
  existingRsvp,
  isPreview,
}: TemplateProps) {
  const settings = parseSettings(invitation.settings);
  const [isOpened, setIsOpened] = useState(isPreview || false);
  const theme = resolveTemplateTheme(christianTheme, settings);

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        fontFamily: theme.fonts.body,
      }}
    >
      <Ambience theme={theme} particle="sparkle" />
      {!isPreview && (
        <CoverSection
          invitation={invitation}
          guestName={guestName}
          theme={theme}
          onOpen={() => setIsOpened(true)}
          particle="sparkle"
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
          eyebrow="Tuhan Memberkati"
          title="Dalam kasih-Nya"
          subtitle="Dengan penuh syukur atas anugerah Tuhan, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri pemberkatan dan perayaan pernikahan kami."
        />

        <ClassicQuoteCard
          quote={
            invitation.quote ||
            'Kasihilah seorang akan yang lain, seperti Aku telah mengasihi kamu.'
          }
          attribution={invitation.quote ? undefined : 'Yohanes 13:34'}
          theme={theme}
        />

        <CoupleSection invitation={invitation} theme={theme} />
        <ClassicDivider
          theme={theme}
          symbol={<CrossMark color={theme.colors.secondary} />}
        />
        <EventsSection invitation={invitation} theme={theme} />
        <ClassicDivider
          theme={theme}
          symbol={<CrossMark color={theme.colors.secondary} />}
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
          greeting="“Dua adalah lebih baik dari pada satu.” — Pengkhotbah 4:9"
        />
      </div>
    </div>
  );
}
