'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Gift } from 'lucide-react';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import type { BankAccount } from '@/types';
import {
  parseSettings,
  isSectionVisible,
  parseBankAccounts,
} from '@/lib/invitation-data';
import { trackEvent } from '@/lib/public-api';
import { SectionHeading, useReducedMotion } from '../motion';
import { alpha, contrastInk } from './editorial-helpers';

interface GiftSectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
}

function BankCard({
  account,
  theme,
  index,
  invitationSlug,
}: {
  account: BankAccount;
  theme: TemplateTheme;
  index: number;
  invitationSlug: string;
}) {
  const reduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const copiedInk = contrastInk(theme.colors.primary);

  const handleCopy = async () => {
    trackEvent(invitationSlug, 'GIFT_CLICK', { bank: account.bankName });
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Salin nomor rekening', account.accountNumber);
    }
  };

  return (
    <motion.article
      className="relative overflow-hidden rounded-[22px] border p-5 text-left shadow-sm sm:p-6"
      style={{
        borderColor: alpha(theme.colors.secondary, '55'),
        background: `linear-gradient(135deg, ${alpha(theme.colors.secondary, '12')} 0%, ${alpha(theme.colors.primary, '12')} 100%)`,
      }}
      initial={reduced ? undefined : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay: index * 0.1 }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <svg
            width="34"
            height="24"
            viewBox="0 0 34 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="0.75"
              y="0.75"
              width="32.5"
              height="22.5"
              rx="4.25"
              fill={alpha(theme.colors.secondary, '24')}
              stroke={alpha(theme.colors.secondary, '90')}
              strokeWidth="1.2"
            />
            <path
              d="M11 1v22M23 1v22M1 8.5h10M23 8.5h10M1 15.5h10M23 15.5h10M11 12h12"
              stroke={alpha(theme.colors.primary, '65')}
              strokeWidth="1"
            />
          </svg>
          <span
            className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70"
            style={{ color: theme.colors.textMuted }}
          >
            Amplop Digital
          </span>
        </div>

        <span
          className="rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider"
          style={{
            borderColor: alpha(theme.colors.secondary, '70'),
            backgroundColor: alpha(theme.colors.primary, '14'),
            color: theme.colors.primary,
          }}
        >
          {account.bankName}
        </span>
      </div>

      <div className="my-3">
        <p
          className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] opacity-65"
          style={{ color: theme.colors.textMuted }}
        >
          Nomor Rekening
        </p>
        <p
          className="select-all font-mono text-xl font-semibold tracking-[0.08em] tabular-nums sm:text-2xl"
          style={{ color: theme.colors.text }}
        >
          {account.accountNumber}
        </p>
      </div>

      <div
        className="mt-4 flex items-center justify-between gap-3 border-t pt-3.5"
        style={{ borderColor: alpha(theme.colors.secondary, '30') }}
      >
        <div className="min-w-0">
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-65"
            style={{ color: theme.colors.textMuted }}
          >
            Atas Nama
          </p>
          <p
            className="truncate text-xs font-semibold uppercase tracking-wide sm:text-sm"
            style={{ color: theme.colors.text }}
          >
            {account.accountHolder}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-live="polite"
          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-opacity hover:opacity-90"
          style={{
            borderColor: copied
              ? theme.colors.primary
              : alpha(theme.colors.secondary, '80'),
            color: copied ? copiedInk : theme.colors.text,
            backgroundColor: copied
              ? theme.colors.primary
              : alpha(theme.colors.secondary, '24'),
          }}
        >
          {copied ? (
            <>
              <Check size={13} className="stroke-[2.5]" aria-hidden="true" />
              Tersalin
            </>
          ) : (
            <>
              <Copy size={13} aria-hidden="true" />
              Salin
            </>
          )}
        </button>
      </div>
    </motion.article>
  );
}

export function GiftSection({ invitation, theme }: GiftSectionProps) {
  const visible = isSectionVisible(
    parseSettings(invitation.settings),
    'showGift'
  );
  const accounts = parseBankAccounts(invitation.bankAccounts);

  if (!visible || accounts.length === 0) return null;

  return (
    <section
      className="px-6 py-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="mx-auto max-w-md">
        <SectionHeading
          title="Amplop Digital"
          subtitle="Doa restu Anda adalah karunia terindah. Apabila ingin memberikan tanda kasih, dapat disampaikan melalui:"
          theme={theme}
          icon={
            <Gift
              size={22}
              aria-hidden="true"
              style={{ color: theme.colors.primary }}
            />
          }
        />

        <div className="mt-6 space-y-4">
          {accounts.map((account, index) => (
            <BankCard
              key={account.id}
              account={account}
              theme={theme}
              index={index}
              invitationSlug={invitation.slug}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
