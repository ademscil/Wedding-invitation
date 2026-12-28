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

interface EventsSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
}

export function EventsSection({ invitation, theme }: EventsSectionProps) {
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
        <SectionHeading
          title="Acara Pernikahan"
          subtitle="Rangkaian acara yang akan diselenggarakan"
          theme={theme}
        />

        <div className="grid grid-cols-1 gap-6">
          {events.map((event, index) => {
            const parsedDate = event.date ? new Date(event.date) : null;
            const formattedDate =
              parsedDate && !Number.isNaN(parsedDate.getTime())
                ? format(parsedDate, 'EEEE, d MMMM yyyy', { locale: id })
                : event.date;
            const calendarUrl = buildCalendarUrl(event, couple);

            return (
              <motion.article
                key={event.id}
                className="relative overflow-hidden rounded-[24px] border p-7 text-center shadow-sm"
                style={{
                  borderColor: alpha(theme.colors.secondary, '55'),
                  backgroundColor: alpha(theme.colors.secondary, '0c'),
                }}
                initial={reduced ? undefined : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.12,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-[18px] border border-dashed"
                  style={{ borderColor: alpha(theme.colors.secondary, '30') }}
                />

                <p
                  className="relative text-[10px] font-semibold uppercase tracking-[0.26em]"
                  style={{
                    color: theme.colors.secondary,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  Save The Date
                </p>

                <h3
                  className="relative mt-2 text-2xl font-medium tracking-[-0.02em] sm:text-3xl"
                  style={{
                    color: theme.colors.primary,
                    fontFamily: theme.fonts.heading,
                  }}
                >
                  {event.name}
                </h3>

                <div
                  aria-hidden="true"
                  className="mx-auto my-5 h-px w-16"
                  style={{ backgroundColor: alpha(theme.colors.secondary, '65') }}
                />

                <div className="relative space-y-3">
                  <div className="flex items-center justify-center gap-2">
                    <Calendar
                      size={15}
                      aria-hidden="true"
                      style={{ color: theme.colors.secondary }}
                    />
                    <span
                      className="text-sm font-medium tabular-nums"
                      style={{
                        color: theme.colors.text,
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      {formattedDate}
                    </span>
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <Clock
                      size={15}
                      aria-hidden="true"
                      style={{ color: theme.colors.secondary }}
                    />
                    <span
                      className="text-sm tabular-nums"
                      style={{
                        color: theme.colors.textMuted,
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      {event.startTime}
                      {event.endTime ? ` – ${event.endTime}` : ' – Selesai'}
                    </span>
                  </div>

                  <div className="pt-2">
                    <div className="flex items-center justify-center gap-1.5">
                      <MapPin
                        size={15}
                        aria-hidden="true"
                        style={{ color: theme.colors.primary }}
                      />
                      <span
                        className="text-sm font-semibold"
                        style={{
                          color: theme.colors.text,
                          fontFamily: theme.fonts.body,
                        }}
                      >
                        {event.venue}
                      </span>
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
                  </div>
                </div>

                <div className="relative mt-6 flex flex-wrap justify-center gap-2.5">
                  {event.mapUrl && (
                    <a
                      href={event.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                      style={{
                        borderColor: alpha(theme.colors.primary, '80'),
                        color: theme.colors.primary,
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      <MapPin size={14} aria-hidden="true" />
                      Buka Maps
                    </a>
                  )}
                  {calendarUrl && (
                    <a
                      href={calendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: theme.colors.primary,
                        color: btnInk,
                        fontFamily: theme.fonts.body,
                      }}
                    >
                      <Calendar size={14} aria-hidden="true" />
                      Simpan Tanggal
                    </a>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
