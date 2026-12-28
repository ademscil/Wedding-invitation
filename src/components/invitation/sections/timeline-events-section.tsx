'use client';

import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Calendar, MapPin, Clock } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import {
  parseEvents,
  buildCalendarUrl,
  coupleNames,
} from '@/lib/invitation-data';
import { useReducedMotion, SectionHeading } from '../motion';
import { alpha, contrastInk } from './editorial-helpers';

interface TimelineEventsSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
  title?: string;
  subtitle?: string;
}

function mapsUrl(venue: string, address: string): string {
  const query = encodeURIComponent([venue, address].filter(Boolean).join(', '));
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

/** Vertical connecting-line timeline layout (akad/resepsi style). */
export function TimelineEventsSection({
  invitation,
  theme,
  title = 'Acara Pernikahan',
  subtitle = 'Rangkaian acara yang akan diselenggarakan',
}: TimelineEventsSectionProps) {
  const reduced = useReducedMotion();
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
        <SectionHeading title={title} subtitle={subtitle} theme={theme} />

        <div className="relative">
          {events.length > 1 && (
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-1/2 top-2 w-px -translate-x-1/2"
              style={{
                backgroundImage: `linear-gradient(to bottom, transparent, ${alpha(theme.colors.secondary, '85')} 12%, ${alpha(theme.colors.secondary, '85')} 88%, transparent)`,
              }}
            />
          )}

          <div className="space-y-8">
            {events.map((event, index) => {
              const parsed = event.date ? new Date(event.date) : null;
              const formattedDate =
                parsed && !Number.isNaN(parsed.getTime())
                  ? format(parsed, 'EEEE, d MMMM yyyy', { locale: id })
                  : event.date;
              const calendarUrl = buildCalendarUrl(event, couple);
              const targetMapUrl =
                event.mapUrl ||
                (event.address?.trim()
                  ? mapsUrl(event.venue, event.address)
                  : null);

              return (
                <motion.article
                  key={event.id}
                  className="relative flex flex-col items-center text-center"
                  initial={reduced ? undefined : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.14 }}
                >
                  <div
                    aria-hidden="true"
                    className="relative z-10 mb-4 h-3.5 w-3.5 rotate-45 border-2"
                    style={{
                      backgroundColor: theme.colors.primary,
                      borderColor: theme.colors.background,
                    }}
                  />

                  <div
                    className="relative z-10 w-full rounded-[24px] border px-6 py-7 shadow-sm"
                    style={{
                      borderColor: alpha(theme.colors.secondary, '55'),
                      backgroundColor: theme.colors.background,
                      backgroundImage: `linear-gradient(${alpha(theme.colors.secondary, '10')}, ${alpha(theme.colors.secondary, '10')})`,
                    }}
                  >
                    <h3
                      className="mb-3 text-3xl leading-snug"
                      style={{
                        color: theme.colors.primary,
                        fontFamily: theme.fonts.script,
                      }}
                    >
                      {event.name}
                    </h3>

                    <p
                      className="mb-1 text-sm font-medium tabular-nums"
                      style={{
                        color: theme.colors.text,
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      {formattedDate}
                    </p>

                    <p
                      className="mb-4 flex items-center justify-center gap-1.5 text-sm tabular-nums"
                      style={{
                        color: theme.colors.textMuted,
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      <Clock size={14} aria-hidden="true" />
                      {event.startTime}
                      {event.endTime ? ` – ${event.endTime}` : ' – Selesai'}
                    </p>

                    <div
                      className="flex items-center justify-center gap-1.5 text-sm font-semibold"
                      style={{
                        color: theme.colors.text,
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      <MapPin
                        size={14}
                        aria-hidden="true"
                        style={{ color: theme.colors.secondary }}
                      />
                      {event.venue}
                    </div>

                    {event.address?.trim() && (
                      <p
                        className="mx-auto mt-1 max-w-xs text-xs leading-relaxed"
                        style={{
                          color: theme.colors.textMuted,
                          fontFamily: theme.fonts.body,
                        }}
                      >
                        {event.address}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                      {calendarUrl && (
                        <a
                          href={calendarUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-80"
                          style={{
                            borderColor: alpha(theme.colors.secondary, '85'),
                            color: theme.colors.primary,
                            fontFamily: theme.fonts.body,
                          }}
                        >
                          <Calendar size={13} aria-hidden="true" />
                          Kalender
                        </a>
                      )}

                      {targetMapUrl && (
                        <a
                          href={targetMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-90"
                          style={{
                            backgroundColor: theme.colors.primary,
                            color: btnInk,
                            fontFamily: theme.fonts.body,
                          }}
                        >
                          <MapPin size={13} aria-hidden="true" />
                          Lihat Lokasi
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
