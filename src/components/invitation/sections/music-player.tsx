'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { TemplateTheme } from '@/templates/types';
import { trackEvent } from '@/lib/public-api';
import { useReducedMotion } from '../motion';
import { contrastInk } from './editorial-helpers';

interface MusicPlayerProps {
  musicUrl?: string;
  theme: TemplateTheme;
  autoPlayOnOpen?: boolean;
  invitationSlug?: string;
}

export function MusicPlayer({
  musicUrl,
  theme,
  autoPlayOnOpen,
  invitationSlug,
}: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);
  const trackedRef = useRef(false);
  const reduced = useReducedMotion();
  const iconColor = contrastInk(theme.colors.primary);

  const recordPlay = () => {
    if (trackedRef.current || !invitationSlug) return;
    trackedRef.current = true;
    trackEvent(invitationSlug, 'MUSIC_PLAY');
  };

  useEffect(() => {
    setMounted(true);
    if (musicUrl) {
      audioRef.current = new Audio(musicUrl);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.5;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [musicUrl]);

  useEffect(() => {
    if (autoPlayOnOpen && audioRef.current && !isPlaying) {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          recordPlay();
        })
        .catch(() => {
          // Autoplay blocked by browser.
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlayOnOpen]);

  const togglePlay = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          recordPlay();
        })
        .catch(() => {
          // Playback rejected.
        });
    }
  };

  if (!musicUrl || !mounted) return null;

  return (
    <motion.button
      type="button"
      onClick={togglePlay}
      className="wi-fixed fixed bottom-6 right-[calc(1.5rem+var(--wi-gutter))] z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg"
      style={{ backgroundColor: theme.colors.primary, color: iconColor }}
      initial={reduced ? undefined : { opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 260, damping: 18 }}
      whileHover={reduced ? undefined : { scale: 1.08 }}
      whileTap={reduced ? undefined : { scale: 0.94 }}
      aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
      aria-pressed={isPlaying}
    >
      {isPlaying && !reduced && (
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          style={{
            border: `1px solid ${theme.colors.primary}`,
            animation: 'wi-pulse-ring 2s ease-out infinite',
          }}
        />
      )}

      {isPlaying ? (
        <motion.span
          className="flex items-center justify-center"
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <circle cx="12" cy="12" r="2.6" fill="currentColor" />
            <path
              d="M12 4.5a7.5 7.5 0 0 1 7.5 7.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.6"
            />
          </svg>
        </motion.span>
      ) : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="1.6"
            opacity="0.75"
          />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" opacity="0.75" />
          <line
            x1="4"
            y1="20"
            x2="20"
            y2="4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}
    </motion.button>
  );
}
