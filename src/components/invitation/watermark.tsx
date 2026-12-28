import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { APP_NAME } from '@/lib/constants';

/**
 * Attribution badge shown on tiers whose plan includes a watermark.
 * Rendered server-side alongside the template so it cannot be toggled off
 * from the client.
 */
export function InvitationWatermark() {
  return (
    <div className="pointer-events-none fixed bottom-3 left-1/2 z-50 -translate-x-1/2">
      <Link
        href="/?utm_source=invitation_watermark&utm_medium=referral"
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto group flex items-center gap-1.5 rounded-full border border-white/15 bg-[#172f28]/85 px-4 py-1.5 text-[11px] font-medium text-[#fffaf0] shadow-lg backdrop-blur-md transition-transform hover:scale-105 hover:bg-[#172f28]"
      >
        <Sparkles className="h-3 w-3 text-[#e4bd80]" aria-hidden="true" />
        <span className="opacity-80">Dibuat dengan</span>
        <span className="font-semibold text-[#e4bd80]">{APP_NAME}</span>
        <span className="hidden text-white/45 sm:inline" aria-hidden="true">
          ·
        </span>
        <span className="hidden text-[#fffaf0]/95 group-hover:underline sm:inline">
          Buat Gratis
        </span>
      </Link>
    </div>
  );
}
