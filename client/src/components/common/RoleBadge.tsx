import { Eye, Shield, User as UserIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { UserRole, UserStatus } from '@/types';

const ROLE_CONFIG: Record<
  UserRole,
  { label: string; variant: 'violet' | 'indigo' | 'teal'; Icon: typeof Shield }
> = {
  ADMIN: { label: 'Admin', variant: 'violet', Icon: Shield },
  USER: { label: 'User', variant: 'indigo', Icon: UserIcon },
  VIEWER: { label: 'Viewer', variant: 'teal', Icon: Eye },
};

export function RoleBadge({ role, className }: { role: UserRole; className?: string }) {
  const { label, variant, Icon } = ROLE_CONFIG[role];
  return (
    <Badge variant={variant} className={className}>
      <Icon className="size-3" aria-hidden />
      {label}
    </Badge>
  );
}

export function StatusBadge({ status, className }: { status: UserStatus; className?: string }) {
  const isActive = status === 'ACTIVE';
  return (
    <Badge variant={isActive ? 'success' : 'muted'} className={className}>
      <span
        className={cn('size-1.5 rounded-full', isActive ? 'bg-success' : 'bg-muted-foreground')}
        aria-hidden
      />
      {isActive ? 'Active' : 'Inactive'}
    </Badge>
  );
}
