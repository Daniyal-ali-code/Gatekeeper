import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { UserRole, UserStatus } from '@/types';

export interface UserFilterValues {
  search: string;
  role: UserRole | 'ALL';
  status: UserStatus | 'ALL';
}

interface UserFiltersProps {
  values: UserFilterValues;
  onChange: (patch: Partial<UserFilterValues>) => void;
  onReset: () => void;
}

/** Search + dimension filters, kept on a single row above the table. */
export function UserFilters({ values, onChange, onReset }: UserFiltersProps) {
  const hasActiveFilters =
    values.search.length > 0 || values.role !== 'ALL' || values.status !== 'ALL';

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1 sm:max-w-xs">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={values.search}
          onChange={(event) => onChange({ search: event.target.value })}
          placeholder="Search by name or email…"
          className="pl-9"
          aria-label="Search users"
        />
        {values.search && (
          <button
            type="button"
            onClick={() => onChange({ search: '' })}
            className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={values.role}
          onValueChange={(value) => onChange({ role: value as UserFilterValues['role'] })}
        >
          <SelectTrigger className="w-[140px]" aria-label="Filter by role">
            <SlidersHorizontal className="size-3.5 shrink-0 opacity-60" aria-hidden />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All roles</SelectItem>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="USER">Member</SelectItem>
            <SelectItem value="VIEWER">Viewer</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={values.status}
          onValueChange={(value) => onChange({ status: value as UserFilterValues['status'] })}
        >
          <SelectTrigger className="w-[150px]" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="INACTIVE">Inactive</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X className="size-4" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
