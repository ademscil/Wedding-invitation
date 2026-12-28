'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import {
  parseSettings,
  parseEvents,
  isSectionVisible,
  buildCalendarUrl,
  coupleNames,
} from '@/lib/invitation-data';
import { useReducedMotion } from '../motion';
import { alpha } from './editorial-helpers';

interface CountdownSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetDate: Date): TimeLeft | null {
  const difference = targetDate.getTime() - Date.now();
  if (difference <= 0) return null;
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
}

function CountdownUnit({
  value,
  label,
  theme,
}: {
  value: number;
  label: string;
  theme: TemplateTheme;
}) {
  return (
    <div className="flex flex-col items-center">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl border text-2xl font-medium tabular-nums shadow-sm"
        style={{
          borderColor: alpha(theme.colors.secondary, '55'),
          backgroundColor: alpha(theme.colors.secondary, '14'),
          color: theme.colors.primary,
          fontFamily: theme.fonts.heading,
        }}
      >
        {String(value).padStart(2, '0')}
      </div>
      <span
        className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em]"
        style={{
          color: theme.colors.textMuted,
          fontFamily: theme.fonts.body,
        }}
      >
        {label}
      </span>
    </div>
  );
}

export function CountdownSection({ invitation, theme }: CountdownSectionProps) {
  const reduced = useReducedMotion();
  const visible = isSectionVisible(
    parseSettings(invitation.settings),
    'showCountdown'
  );

  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [isPast, setIsPast] = useState(false);
  const [mounted, setMounted] = useState(false);

  const couple = coupleNames(invitation);
  const firstEvent = parseEvents(invitation.events)[0];
  const calendarUrl = firstEvent
    ? buildCalendarUrl(firstEvent, couple)
    : invitation.weddingDate
      ? buildCalendarUrl(
          {
            id: 'wedding-main',
            name: 'Pernikahan',
            date: new Date(invitation.weddingDate).toISOString().split('T')[0],
            startTime: '08:00',
            venue: '',
            address: '',
          },
          couple
        )
      : null;

  useEffect(() => {
    setMounted(true);
    if (!invitation.weddingDate) return;

    const targetDate = new Date(invitation.weddingDate);
    const updateCountdown = () => {
      const remaining = calculateTimeLeft(targetDate);
      if (remaining) {
        setTimeLeft(remaining);
        setIsPast(false);
      } else {
        setTimeLeft(null);
        setIsPast(true);
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [invitation.weddingDate]);

  if (!visible || !invitation.weddingDate) return null;

  return (
    <section
      className="px-6 py-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <motion.div
        className="mx-auto max-w-md text-center"
        initial={reduced ? undefined : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <p
          className="text-[10px] font-semibold uppercase tracking-[0.26em]"
          style={{ color: theme.colors.secondary, fontFamily: theme.fonts.body }}
        >
          Menuju Hari Bahagia
        </p>
        <h2
          className="mb-8 mt-2 text-3xl font-medium tracking-[-0.02em] sm:text-4xl"
          style={{ color: theme.colors.text, fontFamily: theme.fonts.heading }}
        >
          Menghitung Hari
        </h2>

        {mounted && isPast ? (
          <p
            className="text-3xl leading-snug"
            style={{ color: theme.colors.primary, fontFamily: theme.fonts.script }}
          >
            Hari bahagia telah tiba
          </p>
        ) : (
          <div className="flex items-center justify-center gap-2.5 xs:gap-3">
            <CountdownUnit
              value={mounted && timeLeft ? timeLeft.days : 0}
              label="Hari"
              theme={theme}
            />
            <span
              aria-hidden="true"
              className="pb-6 text-lg opacity-50"
              style={{ color: theme.colors.secondary }}
            >
              :
            </span>
            <CountdownUnit
              value={mounted && timeLeft ? timeLeft.hours : 0}
              label="Jam"
              theme={theme}
            />
            <span
              aria-hidden="true"
              className="pb-6 text-lg opacity-50"
              style={{ color: theme.colors.secondary }}
            >
              :
            </span>
            <CountdownUnit
              value={mounted && timeLeft ? timeLeft.minutes : 0}
              label="Menit"
              theme={theme}
            />
            <span
              aria-hidden="true"
              className="pb-6 text-lg opacity-50"
              style={{ color: theme.colors.secondary }}
            >
              :
            </span>
            <CountdownUnit
              value={mounted && timeLeft ? timeLeft.seconds : 0}
              label="Detik"
              theme={theme}
            />
          </div>
        )}

        {calendarUrl && (
          <div className="mt-8 flex justify-center">
            <a
              href={calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-85"
              style={{
                borderColor: alpha(theme.colors.primary, '60'),
                backgroundColor: alpha(theme.colors.primary, '12'),
                color: theme.colors.primary,
                fontFamily: theme.fonts.body,
              }}
            >
              <Calendar size={14} aria-hidden="true" />
              Simpan ke Google Calendar
            </a>
          </div>
        )}
      </motion.div>
    </section>
  );
}
