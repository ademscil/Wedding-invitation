'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Send, MessageCircle, Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { id } from 'date-fns/locale';
import type { Invitation, Wish } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import { parseSettings, isSectionVisible } from '@/lib/invitation-data';
import { trpcQuery, trpcMutate, PublicApiError } from '@/lib/public-api';
import { SectionHeading, useReducedMotion } from '../motion';
import { alpha, contrastInk } from './editorial-helpers';

interface WishesSectionProps {
  invitation: Invitation & { wishes: Wish[] };
  theme: TemplateTheme;
  guestName?: string;
}

export function WishesSection({
  invitation,
  theme,
  guestName,
}: WishesSectionProps) {
  const reduced = useReducedMotion();
  const visible = isSectionVisible(
    parseSettings(invitation.settings),
    'showGuestbook'
  );
  const btnInk = contrastInk(theme.colors.primary);

  const [wishes, setWishes] = useState<Wish[]>(invitation.wishes || []);
  const [name, setName] = useState(guestName || '');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [error, setError] = useState('');

  const fetchWishes = useCallback(async () => {
    try {
      const data = await trpcQuery<{ wishes: Wish[] }>('wish.list', {
        invitationSlug: invitation.slug,
        limit: 50,
      });
      if (data?.wishes) setWishes(data.wishes);
    } catch {
      // Leave existing wishes visible if refresh fails.
    }
  }, [invitation.slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      await trpcMutate('wish.create', {
        invitationSlug: invitation.slug,
        guestName: name.trim(),
        message: message.trim(),
      });

      setMessage('');
      setSubmittedSuccess(true);
      setTimeout(() => setSubmittedSuccess(false), 5000);
      await fetchWishes();
    } catch (err) {
      setError(
        err instanceof PublicApiError
          ? err.message
          : 'Gagal mengirim ucapan. Silakan coba lagi.'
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
          title="Ucapan & Doa"
          subtitle="Kirimkan doa restu untuk kedua mempelai"
          theme={theme}
          icon={
            <MessageCircle
              size={22}
              aria-hidden="true"
              style={{ color: theme.colors.primary }}
            />
          }
        />

        <motion.form
          onSubmit={handleSubmit}
          className="mb-7 space-y-4 rounded-[24px] border p-5 sm:p-6"
          style={{
            borderColor: alpha(theme.colors.secondary, '45'),
            backgroundColor: alpha(theme.colors.secondary, '0c'),
          }}
          initial={reduced ? undefined : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
        >
          <div>
            <label
              htmlFor="wish-name"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.fonts.body,
              }}
            >
              Nama Anda
            </label>
            <input
              id="wish-name"
              name="wish-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Anda"
              required
              maxLength={100}
              className="min-h-11 w-full rounded-xl border bg-transparent px-4 py-2.5 text-base outline-none sm:text-sm"
              style={{
                borderColor: alpha(theme.colors.secondary, '55'),
                color: theme.colors.text,
                fontFamily: theme.fonts.body,
              }}
            />
          </div>

          <div>
            <label
              htmlFor="wish-message"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{
                color: theme.colors.textMuted,
                fontFamily: theme.fonts.body,
              }}
            >
              Ucapan &amp; Doa
            </label>
            <textarea
              id="wish-message"
              name="wish-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tulis ucapan dan doa restu Anda..."
              required
              maxLength={500}
              rows={4}
              className="w-full rounded-xl border bg-transparent px-4 py-3 text-base outline-none sm:text-sm"
              style={{
                borderColor: alpha(theme.colors.secondary, '55'),
                color: theme.colors.text,
                fontFamily: theme.fonts.body,
              }}
            />
          </div>

          {submittedSuccess && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 rounded-xl border p-3 text-center text-xs font-semibold"
              style={{
                borderColor: alpha(theme.colors.primary, '40'),
                backgroundColor: alpha(theme.colors.primary, '14'),
                color: theme.colors.primary,
                fontFamily: theme.fonts.body,
              }}
            >
              <Heart className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
              <span>Doa dan restu Anda telah terkirim. Terima kasih!</span>
            </div>
          )}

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
            disabled={isSubmitting || !name.trim() || !message.trim()}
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
                Kirim Ucapan
              </>
            )}
          </button>
        </motion.form>

        <div
          className="wi-scrollbar min-h-0 max-h-96 space-y-3 overflow-y-auto pr-1"
          tabIndex={wishes.length > 3 ? 0 : undefined}
          aria-label="Daftar ucapan tamu"
        >
          {wishes.map((wish) => (
            <article
              key={wish.id}
              className="rounded-2xl border p-4"
              style={{
                borderColor: alpha(theme.colors.secondary, '38'),
                backgroundColor: alpha(theme.colors.secondary, '0a'),
              }}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                    style={{
                      backgroundColor: alpha(theme.colors.primary, '1a'),
                      color: theme.colors.primary,
                    }}
                  >
                    {wish.guestName.trim().charAt(0).toUpperCase() || '?'}
                  </span>
                  <p
                    className="truncate text-sm font-semibold"
                    style={{
                      color: theme.colors.text,
                      fontFamily: theme.fonts.body,
                    }}
                  >
                    {wish.guestName}
                  </p>
                </div>
                <span
                  className="shrink-0 text-[11px]"
                  style={{
                    color: theme.colors.textMuted,
                    fontFamily: theme.fonts.body,
                  }}
                >
                  {formatDistanceToNow(new Date(wish.createdAt), {
                    addSuffix: true,
                    locale: id,
                  })}
                </span>
              </div>
              <p
                className="pl-9 text-sm leading-relaxed"
                style={{
                  color: theme.colors.textMuted,
                  fontFamily: theme.fonts.body,
                }}
              >
                {wish.message}
              </p>
            </article>
          ))}

          {wishes.length === 0 && (
            <p
              className="rounded-2xl border border-dashed py-8 text-center text-sm"
              style={{
                borderColor: alpha(theme.colors.secondary, '45'),
                color: theme.colors.textMuted,
                fontFamily: theme.fonts.body,
              }}
            >
              Belum ada ucapan. Jadilah yang pertama!
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
