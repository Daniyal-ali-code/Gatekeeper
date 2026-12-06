import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface LogoProps {
  to?: string;
  /** Hides the wordmark, e.g. in the collapsed sidebar rail. */
  compact?: boolean;
  className?: string;
}

export function Logo({ to = '/', compact = false, className }: LogoProps) {
  return (
    <Link
      to={to}
      className={cn('flex items-center gap-2.5 font-bold tracking-tight', className)}
      aria-label="Gatekeeper home"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-brand-3 text-primary-foreground shadow-sm">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
          <path
            d="M12 3l7 3.2v5.1c0 4.3-2.9 8.2-7 9.2-4.1-1-7-4.9-7-9.2V6.2L12 3z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 12.2l2.2 2.2L15.4 10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && <span className="text-lg">Gatekeeper</span>}
    </Link>
  );
}
