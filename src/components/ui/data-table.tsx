'use client';

import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Scrollable accessible data table region per modern-web-guidance:
 * - `tabIndex={0}` + `role="region"` + `aria-labelledby` (referencing caption)
 *   so keyboard users can scroll horizontally if columns overflow.
 */
export function ResponsiveTableRegion({
  caption,
  captionId,
  children,
  className,
}: {
  caption: string;
  captionId: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className={cn(
        'wi-scrollbar max-w-full overflow-x-auto rounded-2xl border border-[#e6e6dd] bg-[#fffefa]',
        className
      )}
    >
      <table className="w-full border-separate border-spacing-0 text-sm">
        <caption id={captionId} className="visually-hidden">
          {caption}
        </caption>
        {children}
      </table>
    </div>
  );
}

/** Standardized pagination footer for admin/dashboard lists. */
export function PaginationBar({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Navigasi halaman"
      className="mt-5 flex items-center justify-between gap-3 border-t border-[#e6e6dd] pt-4"
    >
      <p className="text-xs font-medium text-[#647168] tabular-nums">
        Halaman {page} dari {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          disabled={page <= 1}
          aria-label="Halaman sebelumnya"
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Sebelumnya
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          disabled={page >= totalPages}
          aria-label="Halaman berikutnya"
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

/** Standardized empty state for lists and filtered searches. */
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#d6d9ce] bg-[#faf9f4] px-6 py-12 text-center">
      <p className="font-display text-lg font-medium text-[#1d3d33]">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-[#647168]">{description}</p>
      )}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
