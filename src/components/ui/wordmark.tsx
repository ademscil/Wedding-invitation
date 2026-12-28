import { Flower2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Wordmark({
  className,
  admin = false,
}: {
  className?: string;
  admin?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 font-display text-2xl font-bold tracking-tight text-primary',
        className
      )}
    >
      <Flower2 aria-hidden size="1.15em" strokeWidth={1.35} />
      WedInvite
      {admin && (
        <span className="font-sans text-[10px] uppercase tracking-wider">
          Admin
        </span>
      )}
    </span>
  );
}
