import type { LucideIcon } from 'lucide-react';

export function SummaryTile({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="min-w-0 bg-white p-4 [overflow-wrap:anywhere] sm:p-6">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Icon size={16} className="shrink-0 text-primary" />
        {label}
      </div>
      <p
        className={`mt-2 text-lg font-semibold tabular-nums sm:text-xl ${tone ?? ''}`}
      >
        {value.toLocaleString('id-ID')}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
