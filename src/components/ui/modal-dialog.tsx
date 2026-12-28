'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ModalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Light dismiss & Esc ('any'), Esc only ('closerequest'), or controlled only ('none'). */
  closedBy?: 'any' | 'closerequest' | 'none';
  /** Visually hide the header (e.g. photo lightbox) while preserving accessible name. */
  hideHeader?: boolean;
  /** Dark backdrop surface variant (e.g. gallery lightbox). */
  tone?: 'light' | 'dark';
  maxWidthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/**
 * Standardized native `<dialog>` modal following modern-web-guidance:
 * - Uses `.showModal()` so the browser manages top-layer, inert background,
 *   focus containment, Esc dismissal, and focus return.
 * - Never adds redundant `role="dialog"` or `aria-modal`.
 * - Includes progressive-enhancement outside-pointer fallback when `closedBy`
 *   is unsupported (e.g. Safari).
 */
export function ModalDialog({
  open,
  onOpenChange,
  title,
  description,
  closedBy = 'any',
  hideHeader = false,
  tone = 'light',
  maxWidthClass = 'max-w-lg',
  children,
  footer,
  className,
}: ModalDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      if (open) onOpenChange(false);
    };

    const handleCancel = (e: Event) => {
      if (closedBy === 'none') {
        e.preventDefault();
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);

    // Fallback light-dismiss for browsers without HTMLDialogElement.prototype.closedBy
    let cleanupOutside: (() => void) | undefined;
    if (closedBy === 'any' && !('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      cleanupOutside = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      cleanupOutside?.();
    };
  }, [closedBy, onOpenChange, open]);

  const dialogAttrs = {
    closedby: closedBy,
  } as Record<string, string>;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      {...dialogAttrs}
      className={cn(
        'm-auto w-[min(calc(100vw-2rem),var(--modal-w,36rem))] max-h-[calc(100svh-2rem)] overflow-y-auto wi-scrollbar rounded-[22px] p-0 shadow-2xl',
        maxWidthClass,
        tone === 'dark'
          ? 'border border-white/15 bg-[#111916] text-white'
          : 'border border-[#e6e6dd] bg-[#fffefa] text-[#1d3d33]',
        className
      )}
    >
      {hideHeader ? (
        <>
          <h1 id={titleId} className="visually-hidden">
            {title}
          </h1>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => ref.current?.close()}
            className={cn(
              'absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-2',
              tone === 'dark'
                ? 'bg-black/55 text-white hover:bg-black/80'
                : 'bg-[#f8f8f3] text-[#1d3d33] hover:bg-[#e6e6dd]'
            )}
          >
            <X className="h-5 w-5" />
          </button>
        </>
      ) : (
        <div
          className={cn(
            'flex items-start justify-between gap-4 border-b px-6 py-5',
            tone === 'dark' ? 'border-white/10' : 'border-[#e6e6dd]'
          )}
        >
          <div className="min-w-0">
            <h1
              id={titleId}
              className="font-display text-2xl font-medium leading-tight tracking-[-0.025em]"
            >
              {title}
            </h1>
            {description && (
              <p
                id={descId}
                className={cn(
                  'mt-1 text-sm leading-relaxed',
                  tone === 'dark' ? 'text-white/70' : 'text-[#647168]'
                )}
              >
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            aria-label="Tutup"
            onClick={() => ref.current?.close()}
            className={cn(
              'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors',
              tone === 'dark'
                ? 'text-white/75 hover:bg-white/10 hover:text-white'
                : 'text-[#647168] hover:bg-[#f0f5f2] hover:text-[#1d3d33]'
            )}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className={cn(hideHeader ? 'p-4 sm:p-6' : 'px-6 py-5')}>{children}</div>

      {footer && (
        <div
          className={cn(
            'flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end',
            tone === 'dark'
              ? 'border-white/10 bg-black/20'
              : 'border-[#e6e6dd] bg-[#f8f8f3]/70'
          )}
        >
          {footer}
        </div>
      )}
    </dialog>
  );
}
