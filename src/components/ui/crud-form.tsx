'use client';

import * as React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Info,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type NoticeVariant = 'error' | 'success' | 'info' | 'warning';

const noticeStyles: Record<
  NoticeVariant,
  { wrap: string; icon: typeof AlertCircle; role: 'alert' | 'status' }
> = {
  error: {
    wrap: 'border-destructive/25 bg-destructive/8 text-destructive',
    icon: AlertCircle,
    role: 'alert',
  },
  success: {
    wrap: 'border-primary/25 bg-[#edf5ef] text-[#1f5941]',
    icon: CheckCircle2,
    role: 'status',
  },
  warning: {
    wrap: 'border-[#d6b376]/50 bg-[#fcf4e2] text-[#7c552c]',
    icon: AlertTriangle,
    role: 'status',
  },
  info: {
    wrap: 'border-[#e6e6dd] bg-[#f4f6f2] text-[#214c3e]',
    icon: Info,
    role: 'status',
  },
};

/**
 * Standardized inline notification banner using non-color cues (icon + copy)
 * and correct ARIA live urgency (`role="alert"` for errors, `role="status"`
 * for polite feedback).
 */
export function FormNotice({
  variant = 'info',
  title,
  children,
  className,
}: {
  variant?: NoticeVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const cfg = noticeStyles[variant];
  const Icon = cfg.icon;
  return (
    <div
      role={cfg.role}
      className={cn(
        'flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm leading-relaxed',
        cfg.wrap,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

/**
 * Standardized form field wrapper linking `<label>`, persistent hint (placed
 * ABOVE the input so autocomplete popovers do not obscure it), and error text.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  required,
  children,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={id}
        className="text-sm font-medium text-[#1d3d33]"
      >
        {label}
        {required && (
          <span className="ml-1 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="text-xs leading-relaxed text-[#647168]">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  hint?: string;
  error?: string;
}

/**
 * Accessible password field with a `type="button"` visibility toggle exposing
 * `aria-pressed`. Never disables copy/paste or autocomplete.
 */
export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  PasswordInputProps
>(({ className, label, hint, error, id, required, ...props }, ref) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const [visible, setVisible] = React.useState(false);

  const describedBy =
    [hint ? `${inputId}-hint` : '', error ? `${inputId}-error` : '']
      .filter(Boolean)
      .join(' ') || undefined;

  const inputEl = (
    <div className="relative">
      <input
        id={inputId}
        ref={ref}
        type={visible ? 'text' : 'password'}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'flex min-h-11 w-full rounded-xl border border-[#d6d9ce] bg-[#fffefa] px-3.5 py-2 pr-11 text-base text-[#1d3d33] placeholder:text-[#7c887e] transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm',
          error && 'border-destructive focus-visible:ring-destructive/25',
          className
        )}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-pressed={visible}
        aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[#647168] transition-colors hover:text-[#1d3d33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  if (!label) return inputEl;

  return (
    <FormField
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      required={required}
    >
      {inputEl}
    </FormField>
  );
});
PasswordInput.displayName = 'PasswordInput';

export interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  hideLabel?: boolean;
}

/**
 * Standardized native `<select>` with custom chevron, accessible `<label>`,
 * and iOS-zoom-safe text sizing.
 */
export const SelectField = React.forwardRef<
  HTMLSelectElement,
  SelectFieldProps
>(
  (
    { className, label, hint, error, hideLabel, id, required, children, ...props },
    ref
  ) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;

    const describedBy =
      [hint ? `${selectId}-hint` : '', error ? `${selectId}-error` : '']
        .filter(Boolean)
        .join(' ') || undefined;

    const selectEl = (
      <div className="relative">
        <select
          id={selectId}
          ref={ref}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'min-h-11 w-full appearance-none rounded-xl border border-[#d6d9ce] bg-[#fffefa] py-2 pl-3.5 pr-10 text-base text-[#1d3d33] transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm',
            error && 'border-destructive',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647168]"
          aria-hidden="true"
        />
      </div>
    );

    if (!label || hideLabel) {
      return (
        <div>
          {label && (
            <label htmlFor={selectId} className="visually-hidden">
              {label}
            </label>
          )}
          {selectEl}
        </div>
      );
    }

    return (
      <FormField
        id={selectId}
        label={label}
        hint={hint}
        error={error}
        required={required}
      >
        {selectEl}
      </FormField>
    );
  }
);
SelectField.displayName = 'SelectField';
