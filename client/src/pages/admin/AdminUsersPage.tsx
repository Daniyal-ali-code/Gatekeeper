import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { TableSkeleton } from '@/components/common/Skeletons';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { ChangeRoleDialog } from '@/components/users/ChangeRoleDialog';
import { UserFilters, type UserFilterValues } from '@/components/users/UserFilters';
import { UserFormDialog } from '@/components/users/UserFormDialog';
import { UsersTable } from '@/components/users/UsersTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  useCreateUser,
  useDeleteUser,
  useUpdateUser,
  useUpdateUserRole,
  useUpdateUserStatus,
  useUsersQuery,
} from '@/hooks/useUsers';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import type { User, UserRole, UserSortField } from '@/types';

type DialogState =
  | { type: 'none' }
  | { type: 'create' }
  | { type: 'edit'; user: User }
  | { type: 'delete'; user: User }
  | { type: 'status'; user: User }
  | { type: 'role'; user: User };

export default function AdminUsersPage() {
  useDocumentTitle('Users');

  const navigate = useNavigate();
  const { user: currentUser } = useAuth();

  const [filters, setFilters] = useState<UserFilterValues>({
    search: '',
    role: 'ALL',
    status: 'ALL',
  });
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<number>(DEFAULT_PAGE_SIZE);
  const [sortBy, setSortBy] = useState<UserSortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [dialog, setDialog] = useState<DialogState>({ type: 'none' });

  // Debounced so typing doesn't fire a request per keystroke.
  const debouncedSearch = useDebounce(filters.search, 350);

  const queryParams = useMemo(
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

  const { data, isLoading, isFetching, isError, error, refetch } = useUsersQuery(queryParams);

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const updateStatus = useUpdateUserStatus();
  const updateRole = useUpdateUserRole();

  const closeDialog = (): void => setDialog({ type: 'none' });

  const handleFilterChange = (patch: Partial<UserFilterValues>): void => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1); // A changed filter invalidates the current page number.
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

  const users = data?.items ?? [];
  const pagination = data?.pagination;
  const hasActiveFilters =
    debouncedSearch.length > 0 || filters.role !== 'ALL' || filters.status !== 'ALL';

  const renderBody = () => {
    if (isLoading) return <TableSkeleton rows={limit > 10 ? 10 : limit} columns={6} />;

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
          filtered={hasActiveFilters}
          title={hasActiveFilters ? 'No users match your filters' : 'No users found'}
          description={
            hasActiveFilters
              ? 'Try a different search term, or clear the filters to see everyone.'
              : 'Create the first account to get started.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={handleReset}>
                Clear filters
              </Button>
            ) : (
              <Button size="sm" onClick={() => setDialog({ type: 'create' })}>
                <Plus className="size-4" />
                Create user
              </Button>
            )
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
        detailBasePath="/admin/users"
        currentUserId={currentUser?._id}
        actions={{
          onView: (user) => navigate(`/admin/users/${user._id}`),
          onEdit: (user) => setDialog({ type: 'edit', user }),
          onDelete: (user) => setDialog({ type: 'delete', user }),
          onToggleStatus: (user) => setDialog({ type: 'status', user }),
          onChangeRole: (user) => setDialog({ type: 'role', user }),
        }}
      />
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Create, edit and manage every account in your directory."
        actions={
          <>
            <Button
              variant="outline"
              size="icon"
              onClick={() => void refetch()}
              disabled={isFetching}
              aria-label="Refresh users"
            >
              <RefreshCw className={isFetching ? 'size-4 animate-spin' : 'size-4'} />
            </Button>
            <Button onClick={() => setDialog({ type: 'create' })}>
              <Plus className="size-4" />
              Create user
            </Button>
          </>
        }
      />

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

      {/* ------------------------------------------------------------ Dialogs */}
      <UserFormDialog
        open={dialog.type === 'create' || dialog.type === 'edit'}
        onOpenChange={(open) => !open && closeDialog()}
        user={dialog.type === 'edit' ? dialog.user : null}
        currentUserId={currentUser?._id}
        submitting={createUser.isPending || updateUser.isPending}
        onCreate={(payload) =>
          createUser.mutate(payload, { onSuccess: closeDialog })
        }
        onUpdate={(id, payload) =>
          updateUser.mutate({ id, payload }, { onSuccess: closeDialog })
        }
      />

      <ChangeRoleDialog
        open={dialog.type === 'role'}
        onOpenChange={(open) => !open && closeDialog()}
        user={dialog.type === 'role' ? dialog.user : null}
        submitting={updateRole.isPending}
        onConfirm={(id: string, role: UserRole) =>
          updateRole.mutate({ id, role }, { onSuccess: closeDialog })
        }
      />

      <ConfirmDialog
        open={dialog.type === 'delete'}
        onOpenChange={(open) => !open && closeDialog()}
        title="Delete this user?"
        description={
          dialog.type === 'delete' ? (
            <>
              <span className="font-medium text-foreground">{dialog.user.name}</span> (
              {dialog.user.email}) will be permanently removed. This cannot be undone — their
              activity log entries are retained for audit purposes.
            </>
          ) : null
        }
        confirmLabel="Delete user"
        destructive
        loading={deleteUser.isPending}
        onConfirm={() => {
          if (dialog.type !== 'delete') return;
          deleteUser.mutate(dialog.user._id, { onSuccess: closeDialog });
        }}
      />

      <ConfirmDialog
        open={dialog.type === 'status'}
        onOpenChange={(open) => !open && closeDialog()}
        title={
          dialog.type === 'status' && dialog.user.status === 'ACTIVE'
            ? 'Deactivate this user?'
            : 'Activate this user?'
        }
        description={
          dialog.type === 'status' ? (
            dialog.user.status === 'ACTIVE' ? (
              <>
                <span className="font-medium text-foreground">{dialog.user.name}</span> will be
                signed out and blocked from signing in until reactivated.
              </>
            ) : (
              <>
                <span className="font-medium text-foreground">{dialog.user.name}</span> will regain
                access to the portal immediately.
              </>
            )
          ) : null
        }
        confirmLabel={
          dialog.type === 'status' && dialog.user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'
        }
        destructive={dialog.type === 'status' && dialog.user.status === 'ACTIVE'}
        loading={updateStatus.isPending}
        onConfirm={() => {
          if (dialog.type !== 'status') return;
          updateStatus.mutate(
            {
              id: dialog.user._id,
              status: dialog.user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
            },
            { onSuccess: closeDialog },
          );
        }}
      />
    </div>
  );
}
