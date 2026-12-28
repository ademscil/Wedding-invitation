'use client';

import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import type { LoveStoryEntry } from '@/types';
import {
  parseSettings,
  isSectionVisible,
  parseLoveStory,
} from '@/lib/invitation-data';
import { SectionHeading, useReducedMotion } from '../motion';
import { alpha } from './editorial-helpers';

interface LoveStorySectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
}

export function LoveStorySection({ invitation, theme }: LoveStorySectionProps) {
  const visible = isSectionVisible(
    parseSettings(invitation.settings),
    'showLoveStory'
  );
  const entries = parseLoveStory(invitation.loveStory);

  if (!visible || entries.length === 0) return null;

  return <LoveStoryTimeline entries={entries} theme={theme} />;
}

function LoveStoryTimeline({
  entries,
  theme,
}: {
  entries: LoveStoryEntry[];
  theme: TemplateTheme;
}) {
  const reduced = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 60%'],
  });
  const timelineProgress = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, 1]),
    { stiffness: 80, damping: 22 }
  );

  return (
    <section
      className="px-6 py-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="mx-auto max-w-xl">
        <SectionHeading
          title="Kisah Cinta"
          subtitle="Perjalanan cinta kami"
          theme={theme}
        />

        <div className="relative" ref={timelineRef}>
          <div
            aria-hidden="true"
            className="absolute left-5 top-0 h-full w-px"
            style={{ backgroundColor: alpha(theme.colors.secondary, '2e') }}
          />
          <motion.div
            aria-hidden="true"
            className="absolute left-5 top-0 h-full w-px origin-top"
            style={{
              backgroundColor: theme.colors.secondary,
              scaleY: reduced ? 1 : timelineProgress,
            }}
          />

          <div className="space-y-6">
            {entries.map((entry) => (
              <motion.article
                key={entry.id}
                className="relative pl-12"
                initial={reduced ? undefined : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.6 }}
              >
                <div
                  aria-hidden="true"
                  className="absolute left-5 top-5 z-10 h-3 w-3 -translate-x-1/2 rotate-45 border-2"
                  style={{
                    backgroundColor: theme.colors.primary,
                    borderColor: theme.colors.background,
                  }}
                />

                <div
                  className="rounded-[20px] border p-5"
                  style={{
                    borderColor: alpha(theme.colors.secondary, '45'),
                    backgroundColor: alpha(theme.colors.secondary, '0c'),
                  }}
                >
                  <span
                    className="inline-block rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider tabular-nums"
                    style={{
                      backgroundColor: alpha(theme.colors.primary, '1a'),
                      color: theme.colors.primary,
                      fontFamily: theme.fonts.body,
                    }}
                  >
                    {entry.year}
                  </span>

                  <h3
                    className="mt-2.5 text-xl font-medium tracking-[-0.015em]"
                    style={{
                      color: theme.colors.text,
                      fontFamily: theme.fonts.heading,
                    }}
                  >
                    {entry.title}
                  </h3>

                  <p
                    className="mt-1.5 text-sm leading-relaxed"
                    style={{
                      color: theme.colors.textMuted,
                      fontFamily: theme.fonts.body,
                    }}
                  >
                    {entry.description}
                  </p>

                  {entry.image && (
                    <div
                      className="mt-4 overflow-hidden rounded-xl border"
                      style={{ borderColor: alpha(theme.colors.secondary, '35') }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={entry.image}
                        alt={entry.title}
                        className="h-44 w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
