import { useMemo, useState } from 'react';
import { RefreshCw, Search, ShieldAlert, X } from 'lucide-react';
import { ActivityIcon } from '@/components/common/ActivityFeed';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { RoleBadge } from '@/components/common/RoleBadge';
import { ListSkeleton } from '@/components/common/Skeletons';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useActivityQuery } from '@/hooks/useActivity';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ACTION_LABEL, ACTIVITY_ACTIONS } from '@/lib/constants';
import { formatDateTime, formatRelative } from '@/lib/format';
import type { ActivityAction, ActivityResource } from '@/types';

const RESOURCES: Array<{ value: ActivityResource | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All areas' },
  { value: 'AUTH', label: 'Authentication' },
  { value: 'USER', label: 'Users' },
  { value: 'SETTINGS', label: 'Settings' },
  { value: 'SYSTEM', label: 'System' },
];

interface ActivityPageProps {
  /** Viewer and admin share this screen. */
  readOnlyNotice?: boolean;
}

export default function ActivityPage({ readOnlyNotice = false }: ActivityPageProps) {
  useDocumentTitle('Activity');

  const [search, setSearch] = useState('');
  const [action, setAction] = useState<ActivityAction | 'ALL'>('ALL');
  const [resource, setResource] = useState<ActivityResource | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  const debouncedSearch = useDebounce(search, 350);

  const params = useMemo(
    () => ({
      page,
      limit,
      search: debouncedSearch || undefined,
      action,
      resource,
    }),
    [page, limit, debouncedSearch, action, resource],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = useActivityQuery(params);

  const items = data?.items ?? [];
  const pagination = data?.pagination;
  const hasFilters = debouncedSearch.length > 0 || action !== 'ALL' || resource !== 'ALL';

  const resetFilters = (): void => {
    setSearch('');
    setAction('ALL');
    setResource('ALL');
    setPage(1);
  };

  const renderBody = () => {
    if (isLoading) return <ListSkeleton rows={10} />;

    if (isError) {
      return (
        <ErrorState
          error={error}
          title="Unable to load the activity log"
          description="We could not fetch recorded events. Please try again."
          onRetry={() => void refetch()}
          className="border-0"
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          filtered={hasFilters}
          title={hasFilters ? 'No events match your filters' : 'No activity recorded yet'}
          description={
            hasFilters
              ? 'Try a different search term or clear the filters.'
              : 'Sign-ins and administrative actions will appear here as they happen.'
          }
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
          className="border-0"
        />
      );
    }

    return (
      <ul className="divide-y">
        {items.map((item) => {
          const actor = typeof item.user === 'object' && item.user !== null ? item.user : null;

          return (
            <li key={item._id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
              <ActivityIcon action={item.action} />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-snug">{item.description}</p>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="rounded bg-muted px-1.5 py-0.5 font-medium">
                    {ACTION_LABEL[item.action] ?? item.action}
                  </span>
                  {actor && (
                    <span className="flex items-center gap-1.5">
                      <span className="truncate">{actor.name}</span>
                      <RoleBadge role={actor.role} className="scale-90" />
                    </span>
                  )}
                  {item.ipAddress && <span className="font-mono">{item.ipAddress}</span>}
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-xs font-medium">{formatRelative(item.createdAt)}</p>
                <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                  {formatDateTime(item.createdAt)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity log"
        description={
          readOnlyNotice
            ? 'An immutable record of every consequential action. Read-only for all roles.'
            : 'An immutable record of every consequential action taken in the system.'
        }
        actions={
          <Button
            variant="outline"
            size="icon"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh activity"
          >
            <RefreshCw className={isFetching ? 'size-4 animate-spin' : 'size-4'} />
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          {/* Filters, one row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search descriptions…"
                className="pl-9"
                aria-label="Search activity"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={action}
                onValueChange={(value) => {
                  setAction(value as ActivityAction | 'ALL');
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[200px]" aria-label="Filter by event type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All event types</SelectItem>
                  {ACTIVITY_ACTIONS.map((value) => (
                    <SelectItem key={value} value={value}>
                      {ACTION_LABEL[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={resource}
                onValueChange={(value) => {
                  setResource(value as ActivityResource | 'ALL');
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-[160px]" aria-label="Filter by area">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RESOURCES.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  <X className="size-4" />
                  Clear
                </Button>
              )}
            </div>
          </div>

          {renderBody()}

          {pagination && items.length > 0 && (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              onPageSizeChange={(next) => {
                setLimit(next);
                setPage(1);
              }}
              itemLabel="events"
            />
          )}
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldAlert className="size-3.5" aria-hidden />
        Activity records are append-only. There is no API to edit or delete them.
      </p>
    </div>
  );
}
