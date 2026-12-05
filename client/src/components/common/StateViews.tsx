import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Lock, RefreshCw, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ApiRequestError } from '@/services/api';

interface StateShellProps {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  tone?: 'muted' | 'destructive';
}

function StateShell({ icon, title, description, action, className, tone = 'muted' }: StateShellProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 py-12 text-center',
        className,
      )}
    >
      <div
        className={cn(
          'flex size-12 items-center justify-center rounded-full',
          tone === 'destructive' ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground',
        )}
      >
        {icon}
      </div>
      <div className="space-y-1">
        <p className="font-semibold">{title}</p>
        {description && <p className="mx-auto max-w-md text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export interface EmptyStateProps {
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Switches the icon/copy when the emptiness is caused by active filters. */
  filtered?: boolean;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  filtered = false,
  className,
}: EmptyStateProps) {
  return (
    <StateShell
      className={className}
      icon={filtered ? <SearchX className="size-6" /> : <Inbox className="size-6" />}
      title={title ?? (filtered ? 'No matches found' : 'Nothing here yet')}
      description={
        description ??
        (filtered
          ? 'Try adjusting your search or clearing the filters.'
          : 'Once there is data to show, it will appear here.')
      }
      action={action}
    />
  );
}

export interface ErrorStateProps {
  error?: unknown;
  title?: string;
  description?: ReactNode;
  onRetry?: () => void;
  className?: string;
}

/**
 * Renders a failed request. Messages come from the normalised ApiRequestError,
 * which the API layer has already stripped of any server internals.
 */
export function ErrorState({ error, title, description, onRetry, className }: ErrorStateProps) {
  const isForbidden = error instanceof ApiRequestError && error.isForbidden;

  const resolvedTitle =
    title ?? (isForbidden ? 'You do not have access to this' : 'Something went wrong');

  const resolvedDescription =
    description ??
    (error instanceof ApiRequestError
      ? error.message
      : 'We could not load this content. Please try again.');

  return (
    <StateShell
      className={className}
      tone="destructive"
      icon={isForbidden ? <Lock className="size-6" /> : <AlertCircle className="size-6" />}
      title={resolvedTitle}
      description={resolvedDescription}
      action={
        onRetry && !isForbidden ? (
          <Button variant="outline" size="sm" onClick={onRetry}>
            <RefreshCw className="size-4" />
            Try again
          </Button>
        ) : undefined
      }
    />
  );
}
