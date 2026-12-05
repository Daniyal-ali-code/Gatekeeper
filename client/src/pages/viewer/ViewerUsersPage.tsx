import { useMemo, useState } from 'react';
import { Eye, RefreshCw } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { TableSkeleton } from '@/components/common/Skeletons';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { UserFilters, type UserFilterValues } from '@/components/users/UserFilters';
import { UsersTable } from '@/components/users/UsersTable';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useUsersQuery } from '@/hooks/useUsers';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import type { UserSortField } from '@/types';

/**
 * The user directory without any row actions.
 *
 * Omitting the action menu is presentation only — every mutating endpoint
 * rejects a VIEWER token on the server, so there is nothing to bypass.
 */
export default function ViewerUsersPage() {
  useDocumentTitle('Users');

  const [filters, setFilters] = useState<UserFilterValues>({
    search: '',
    role: 'ALL',
    status: 'ALL',
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<number>(DEFAULT_PAGE_SIZE);
  const [sortBy, setSortBy] = useState<UserSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const debouncedSearch = useDebounce(filters.search, 350);

  const params = useMemo(
    () => ({
      page,
      limit,
      search: debouncedSearch || undefined,
      role: filters.role,
      status: filters.status,
      sortBy,
      sortOrder,
    }),
    [page, limit, debouncedSearch, filters.role, filters.status, sortBy, sortOrder],
  );

  const { data, isLoading, isFetching, isError, error, refetch } = useUsersQuery(params);

  const users = data?.items ?? [];
  const pagination = data?.pagination;
  const hasFilters =
    debouncedSearch.length > 0 || filters.role !== 'ALL' || filters.status !== 'ALL';

  const handleFilterChange = (patch: Partial<UserFilterValues>): void => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const handleReset = (): void => {
    setFilters({ search: '', role: 'ALL', status: 'ALL' });
    setPage(1);
  };

  const handleSort = (field: UserSortField): void => {
    if (field === sortBy) {
      setSortOrder((order) => (order === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const renderBody = () => {
    if (isLoading) return <TableSkeleton rows={limit > 10 ? 10 : limit} columns={5} />;

    if (isError) {
      return (
        <ErrorState
          error={error}
          title="Unable to load users"
          description="We could not fetch the user directory. Please try again."
          onRetry={() => void refetch()}
          className="border-0"
        />
      );
    }

    if (users.length === 0) {
      return (
        <EmptyState
          filtered={hasFilters}
          title={hasFilters ? 'No users match your filters' : 'No users found'}
          action={
            hasFilters ? (
              <Button variant="outline" size="sm" onClick={handleReset}>
                Clear filters
              </Button>
            ) : undefined
          }
          className="border-0"
        />
      );
    }

    return (
      <UsersTable
        users={users}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        detailBasePath="/viewer/users"
      />
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Browse the directory. Search, filter and sort are available."
        actions={
          <Button
            variant="outline"
            size="icon"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh users"
          >
            <RefreshCw className={isFetching ? 'size-4 animate-spin' : 'size-4'} />
          </Button>
        }
      />

      <Alert variant="info">
        <Eye />
        <AlertDescription>
          You have read-only access to this directory. Creating, editing and deleting accounts
          require an administrator.
        </AlertDescription>
      </Alert>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <UserFilters values={filters} onChange={handleFilterChange} onReset={handleReset} />

          <div className="table-scroll">{renderBody()}</div>

          {pagination && users.length > 0 && (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              onPageSizeChange={(next) => {
                setLimit(next);
                setPage(1);
              }}
              itemLabel="users"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
