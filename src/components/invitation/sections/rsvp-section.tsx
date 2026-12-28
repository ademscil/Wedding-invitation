'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Send } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import { SectionHeading, Celebration, useReducedMotion } from '../motion';
import { parseSettings, isSectionVisible } from '@/lib/invitation-data';
import { trpcMutate, PublicApiError } from '@/lib/public-api';
import { alpha, contrastInk } from './editorial-helpers';

interface RsvpSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
  guestName?: string;
  personalLink?: string;
  existingRsvp?: {
    status: string;
    guestCount?: number | null;
    dietaryNotes?: string | null;
  };
}

type RsvpStatus = 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE';

const STATUS_OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: 'ATTENDING', label: 'Hadir' },
  { value: 'NOT_ATTENDING', label: 'Tidak Hadir' },
  { value: 'MAYBE', label: 'Mungkin' },
];

export function RsvpSection({
  invitation,
  theme,
  guestName,
  personalLink,
  existingRsvp,
}: RsvpSectionProps) {
  const reduced = useReducedMotion();
  const visible = isSectionVisible(
    parseSettings(invitation.settings),
    'showRsvp'
  );
  const btnInk = contrastInk(theme.colors.primary);

  const hasExistingRsvp = Boolean(
    existingRsvp?.status && existingRsvp.status !== 'PENDING'
  );
  const [isEditingExisting, setIsEditingExisting] = useState(false);

  const [name, setName] = useState(guestName || '');
  const [status, setStatus] = useState<RsvpStatus | ''>(
    (existingRsvp?.status as RsvpStatus) || ''
  );
  const [guestCount, setGuestCount] = useState(existingRsvp?.guestCount || 1);
  const [dietaryNotes, setDietaryNotes] = useState(
    existingRsvp?.dietaryNotes || ''
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !status) return;

    setIsSubmitting(true);
    setError('');

    try {
      await trpcMutate('guest.submitRsvp', {
        invitationSlug: invitation.slug,
        personalLink: personalLink || undefined,
        name: name.trim(),
        status,
        guestCount,
        dietaryNotes: dietaryNotes.trim() || undefined,
      });
      setIsSubmitted(true);
    } catch (err) {
      setError(
        err instanceof PublicApiError
          ? err.message
          : 'Gagal mengirim RSVP. Silakan coba lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <section
      className="px-6 py-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="mx-auto max-w-md">
        <SectionHeading
          title="Konfirmasi Kehadiran"
          subtitle="Kami menantikan kehadiran Anda"
          theme={theme}
        />

        <motion.div
          className="rounded-[24px] border p-6 shadow-sm sm:p-7"
          style={{
            borderColor: alpha(theme.colors.secondary, '48'),
            backgroundColor: alpha(theme.colors.secondary, '0c'),
          }}
          initial={reduced ? undefined : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {isSubmitted ? (
            <div role="status" className="relative overflow-hidden py-4 text-center">
              <Celebration
                colors={[
                  theme.colors.primary,
                  theme.colors.secondary,
                  theme.colors.accent,
                ]}
              />
              <div
                className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: alpha(theme.colors.primary, '1f') }}
              >
                <Check
                  size={28}
                  aria-hidden="true"
                  style={{ color: theme.colors.primary }}
                />
              </div>
              <h3
                className="text-2xl font-medium"
                style={{
                  color: theme.colors.text,
                  fontFamily: theme.fonts.heading,
                }}
              >
                Terima Kasih!
              </h3>
              <p
                className="mt-2 text-sm"
                style={{
                  color: theme.colors.textMuted,
                  fontFamily: theme.fonts.body,
                }}
              >
                Konfirmasi kehadiran Anda telah kami terima.
              </p>
            </div>
          ) : hasExistingRsvp && !isEditingExisting ? (
            <div role="status" className="py-3 text-center">
              <div
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: alpha(theme.colors.primary, '1f') }}
              >
                <Check
                  size={26}
                  aria-hidden="true"
                  style={{ color: theme.colors.primary }}
                />
              </div>
              <h3
                className="text-2xl font-medium"
                style={{
                  color: theme.colors.text,
                  fontFamily: theme.fonts.heading,
                }}
              >
                Terima Kasih, {name}
              </h3>
              <p
                className="mt-2 text-sm"
                style={{
                  color: theme.colors.textMuted,
                  fontFamily: theme.fonts.body,
                }}
              >
                Status tercatat:{' '}
                <strong style={{ color: theme.colors.primary }}>
                  {status === 'ATTENDING'
                    ? `Hadir (${guestCount} orang)`
                    : status === 'NOT_ATTENDING'
                      ? 'Tidak Dapat Hadir'
                      : 'Mungkin Hadir'}
                </strong>
              </p>
              {dietaryNotes && (
                <p
                  className="mt-2 text-xs italic"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  &ldquo;{dietaryNotes}&rdquo;
                </p>
              )}
              <button
                type="button"
                onClick={() => setIsEditingExisting(true)}
                className="mt-6 inline-flex min-h-10 items-center rounded-full border px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-opacity hover:opacity-80"
                style={{
                  borderColor: alpha(theme.colors.secondary, '85'),
                  color: theme.colors.text,
                  fontFamily: theme.fonts.body,
                }}
              >
                Ubah Konfirmasi
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em]"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  Nama Lengkap
                </label>
                <input
                  id="rsvp-name"
                  name="rsvp-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  required
                  className="min-h-11 w-full rounded-xl border bg-transparent px-4 py-2.5 text-base outline-none transition-colors focus-visible:ring-2 sm:text-sm"
                  style={{
                    borderColor: alpha(theme.colors.secondary, '55'),
                    color: theme.colors.text,
                    fontFamily: theme.fonts.body,
                  }}
                />
              </div>

              <fieldset>
                <legend
                  className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em]"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  Konfirmasi Kehadiran
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {STATUS_OPTIONS.map((option) => {
                    const selected = status === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setStatus(option.value)}
                        className="min-h-11 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors"
                        style={{
                          borderColor: selected
                            ? theme.colors.primary
                            : alpha(theme.colors.secondary, '55'),
                          backgroundColor: selected
                            ? theme.colors.primary
                            : 'transparent',
                          color: selected ? btnInk : theme.colors.text,
                          fontFamily: theme.fonts.body,
                        }}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {status === 'ATTENDING' && (
                <div>
                  <label
                    htmlFor="rsvp-guest-count"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{
                      color: theme.colors.textMuted,
                      fontFamily: theme.fonts.body,
                    }}
                  >
                    Jumlah Tamu
                  </label>
                  <select
                    id="rsvp-guest-count"
                    name="rsvp-guest-count"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="min-h-11 w-full rounded-xl border px-4 py-2.5 text-base outline-none sm:text-sm"
                    style={{
                      borderColor: alpha(theme.colors.secondary, '55'),
                      backgroundColor: theme.colors.background,
                      color: theme.colors.text,
                      fontFamily: theme.fonts.body,
                    }}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} orang
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label
                  htmlFor="rsvp-notes"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em]"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  Catatan (opsional)
                </label>
                <textarea
                  id="rsvp-notes"
                  name="rsvp-notes"
                  value={dietaryNotes}
                  onChange={(e) => setDietaryNotes(e.target.value)}
                  placeholder="Alergi makanan, preferensi khusus, dll."
                  rows={3}
                  className="w-full rounded-xl border bg-transparent px-4 py-3 text-base outline-none sm:text-sm"
                  style={{
                    borderColor: alpha(theme.colors.secondary, '55'),
                    color: theme.colors.text,
                    fontFamily: theme.fonts.body,
                  }}
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-center text-xs font-medium text-destructive"
                  style={{ fontFamily: theme.fonts.body }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting || !name.trim() || !status}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{
                  backgroundColor: theme.colors.primary,
                  color: btnInk,
                  fontFamily: theme.fonts.body,
                }}
              >
                {isSubmitting ? (
                  <span
                    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                  />
                ) : (
                  <>
                    <Send size={14} aria-hidden="true" />
                    Kirim RSVP
                  </>
                )}
              </button>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
