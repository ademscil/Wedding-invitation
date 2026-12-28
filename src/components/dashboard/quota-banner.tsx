'use client';
import { Crown, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { trpc } from '@/lib/trpc/client';
import { formatDate } from '@/lib/utils';

export function QuotaBanner({ details = false }: { details?: boolean }) {
  const { data: q } = trpc.user.getQuota.useQuery(undefined, { staleTime: 0 });
  if (!q) return null;
  const end = q.expiresAt ? new Date(q.expiresAt) : null;
  const soon = end && end.getTime() <= Date.now() + 30 * 86400000;
  const full = q.remainingInvitations === 0;
  if (!details)
    return (
      <Link
        href="/dashboard/upgrade"
        className="inline-flex items-center gap-2 rounded-full bg-[#f6eddb] px-3 py-2 text-xs font-semibold text-[#795721]"
      >
        <Crown size={15} />
        Paket {q.tierName}
      </Link>
    );
  return (
    <div
      className={
        'flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl px-4 py-3 text-xs leading-relaxed ' +
        (soon || full
          ? 'bg-amber-50 text-amber-900'
          : 'bg-[#eeefe9] text-primary-700')
      }
    >
      <span className="inline-flex items-center gap-2">
        {(soon || full) && <AlertCircle size={16} />}{' '}
        {full
          ? 'Kuota undangan habis'
          : q.invitationCount +
            ' undangan' +
            (q.maxInvitations === -1
              ? ' · Tanpa batas'
              : ' dari ' + q.maxInvitations)}
      </span>
      <span>
        {q.maxGuests === -1
          ? 'Tamu tanpa batas'
          : 'Maks. ' + q.maxGuests + ' tamu per undangan'}
      </span>
      {q.features.hasWatermark && <span>Watermark aktif</span>}
      {end && (
        <span>
          {end.getTime() < Date.now()
            ? 'Masa aktif berakhir'
            : 'Masa aktif terdekat berakhir'}{' '}
          {formatDate(end, 'short')}
        </span>
      )}
      <Link
        href="/dashboard/upgrade"
        className="ml-auto font-semibold underline underline-offset-4"
      >
        Detail paket
      </Link>
    </div>
  );
}
