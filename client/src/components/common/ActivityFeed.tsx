import {
  KeyRound,
  LogIn,
  LogOut,
  Settings2,
  ShieldCheck,
  Trash2,
  UserCog,
  UserMinus,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { ACTION_LABEL } from '@/lib/constants';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ActivityAction, ActivityLog } from '@/types';

const ACTION_ICON: Record<ActivityAction, LucideIcon> = {
  LOGIN: LogIn,
  LOGOUT: LogOut,
  REGISTER: UserPlus,
  USER_CREATED: UserPlus,
  USER_UPDATED: UserCog,
  USER_DELETED: Trash2,
  USER_ROLE_CHANGED: ShieldCheck,
  USER_ACTIVATED: UserPlus,
  USER_DEACTIVATED: UserMinus,
  PASSWORD_CHANGED: KeyRound,
  PASSWORD_RESET_REQUESTED: KeyRound,
  PASSWORD_RESET_COMPLETED: KeyRound,
  PROFILE_UPDATED: UserCog,
  SETTINGS_UPDATED: Settings2,
};

const DESTRUCTIVE_ACTIONS = new Set<ActivityAction>(['USER_DELETED', 'USER_DEACTIVATED']);

export function ActivityIcon({ action, className }: { action: ActivityAction; className?: string }) {
  const Icon = ACTION_ICON[action] ?? UserCog;
  const isDestructive = DESTRUCTIVE_ACTIONS.has(action);

  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-full',
        isDestructive ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary',
        className,
      )}
    >
      <Icon className="size-4" aria-hidden />
    </span>
  );
}

interface ActivityFeedProps {
  items: ActivityLog[];
  /** Hides the actor line when the feed is already scoped to one person. */
  hideActor?: boolean;
  className?: string;
}

export function ActivityFeed({ items, hideActor = false, className }: ActivityFeedProps) {
  return (
    <ul className={cn('space-y-4', className)}>
      {items.map((item) => {
        const actorName =
          typeof item.user === 'object' && item.user !== null ? item.user.name : undefined;

        return (
          <li key={item._id} className="flex items-start gap-3">
            <ActivityIcon action={item.action} />
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-snug">{item.description}</p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                <span>{ACTION_LABEL[item.action] ?? item.action}</span>
                <span aria-hidden>·</span>
                <time dateTime={item.createdAt}>{formatRelative(item.createdAt)}</time>
                {!hideActor && actorName && (
                  <>
                    <span aria-hidden>·</span>
                    <span className="truncate">{actorName}</span>
                  </>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
