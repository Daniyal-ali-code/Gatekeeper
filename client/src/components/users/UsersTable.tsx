import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  MoreHorizontal,
  Pencil,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { RoleBadge, StatusBadge } from '@/components/common/RoleBadge';
import { UserCell } from '@/components/common/UserAvatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { User, UserSortField } from '@/types';

export interface UserRowActions {
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onToggleStatus: (user: User) => void;
  onChangeRole: (user: User) => void;
}

interface UsersTableProps {
  users: User[];
  sortBy: UserSortField;
  sortOrder: 'asc' | 'desc';
  onSort: (field: UserSortField) => void;
  /** Base path for the detail link — differs per portal. */
  detailBasePath: string;
  /**
   * Omitted for read-only roles. Hiding the menu is a convenience: the server
   * rejects these operations for anyone who is not an admin regardless.
   */
  actions?: UserRowActions;
  /** Marks the signed-in user's own row and disables self-destructive actions. */
  currentUserId?: string;
}

const COLUMNS: Array<{ field: UserSortField; label: string; className?: string }> = [
  { field: 'name', label: 'User' },
  { field: 'role', label: 'Role' },
  { field: 'status', label: 'Status' },
  { field: 'lastLogin', label: 'Last login', className: 'hidden lg:table-cell' },
  { field: 'createdAt', label: 'Joined', className: 'hidden md:table-cell' },
];

export function UsersTable({
  users,
  sortBy,
  sortOrder,
  onSort,
  detailBasePath,
  actions,
  currentUserId,
}: UsersTableProps) {
  const SortIcon = sortOrder === 'asc' ? ArrowUp : ArrowDown;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {COLUMNS.map((column) => {
            const isSorted = sortBy === column.field;
            return (
              <TableHead key={column.field} className={column.className}>
                <button
                  type="button"
                  onClick={() => onSort(column.field)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded transition-colors hover:text-foreground',
                    isSorted && 'text-foreground',
                  )}
                  aria-label={`Sort by ${column.label}`}
                >
                  {column.label}
                  {isSorted ? (
                    <SortIcon className="size-3.5" aria-hidden />
                  ) : (
                    <ArrowUpDown className="size-3.5 opacity-40" aria-hidden />
                  )}
                </button>
              </TableHead>
            );
          })}
          {actions && (
            <TableHead className="w-14 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          )}
        </TableRow>
      </TableHeader>

      <TableBody>
        {users.map((user) => {
          const isSelf = user._id === currentUserId;

          return (
            <TableRow key={user._id}>
              {/* Narrower identity cell on phones so more columns fit before
                  the table needs to scroll horizontally. */}
              <TableCell className="min-w-[170px] sm:min-w-[220px]">
                <Link
                  to={`${detailBasePath}/${user._id}`}
                  className="rounded transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <UserCell name={user.name} email={user.email} avatar={user.avatar} />
                </Link>
                {isSelf && <span className="ml-12 text-xs text-muted-foreground">That's you</span>}
              </TableCell>

              <TableCell>
                <RoleBadge role={user.role} />
              </TableCell>

              <TableCell>
                <StatusBadge status={user.status} />
              </TableCell>

              <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground lg:table-cell">
                {formatRelative(user.lastLogin)}
              </TableCell>

              <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground md:table-cell">
                {formatDate(user.createdAt)}
              </TableCell>

              {actions && (
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${user.name}`}>
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      <DropdownMenuLabel className="truncate">{user.name}</DropdownMenuLabel>
                      <DropdownMenuSeparator />

                      <DropdownMenuItem onClick={() => actions.onView(user)}>
                        <ShieldCheck className="size-4" />
                        View details
                      </DropdownMenuItem>

                      <DropdownMenuItem onClick={() => actions.onEdit(user)}>
                        <Pencil className="size-4" />
                        Edit user
                      </DropdownMenuItem>

                      <DropdownMenuItem onClick={() => actions.onChangeRole(user)} disabled={isSelf}>
                        <ShieldCheck className="size-4" />
                        Change role
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() => actions.onToggleStatus(user)}
                        disabled={isSelf}
                      >
                        {user.status === 'ACTIVE' ? (
                          <>
                            <UserX className="size-4" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <UserCheck className="size-4" />
                            Activate
                          </>
                        )}
                      </DropdownMenuItem>

                      <DropdownMenuSeparator />

                      <DropdownMenuItem
                        destructive
                        onClick={() => actions.onDelete(user)}
                        disabled={isSelf}
                      >
                        <Trash2 className="size-4" />
                        Delete user
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
