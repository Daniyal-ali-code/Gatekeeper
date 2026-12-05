import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/format';
import { cn } from '@/lib/utils';

interface UserAvatarProps {
  name: string;
  avatar?: string | null;
  className?: string;
}

export function UserAvatar({ name, avatar, className }: UserAvatarProps) {
  return (
    <Avatar className={cn('size-9', className)}>
      {avatar ? <AvatarImage src={avatar} alt="" /> : null}
      <AvatarFallback>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}

interface UserCellProps {
  name: string;
  email: string;
  avatar?: string | null;
  className?: string;
}

/** Avatar + name + email, the standard identity cell in every user table. */
export function UserCell({ name, email, avatar, className }: UserCellProps) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <UserAvatar name={name} avatar={avatar} />
      <div className="min-w-0">
        <p className="truncate font-medium">{name}</p>
        <p className="truncate text-xs text-muted-foreground">{email}</p>
      </div>
    </div>
  );
}
