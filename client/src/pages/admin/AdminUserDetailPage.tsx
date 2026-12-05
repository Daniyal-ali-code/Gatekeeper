import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Fingerprint,
  Mail,
  MapPin,
  Pencil,
  Shield,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import { ActivityFeed } from '@/components/common/ActivityFeed';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleBadge, StatusBadge } from '@/components/common/RoleBadge';
import { ListSkeleton, StatGridSkeleton } from '@/components/common/Skeletons';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { UserAvatar } from '@/components/common/UserAvatar';
import { ChangeRoleDialog } from '@/components/users/ChangeRoleDialog';
import { UserFormDialog } from '@/components/users/UserFormDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useUserActivityQuery } from '@/hooks/useActivity';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import {
  useDeleteUser,
  useUpdateUser,
  useUpdateUserRole,
  useUpdateUserStatus,
  useUserQuery,
} from '@/hooks/useUsers';
import { ROLE_DESCRIPTION } from '@/lib/constants';
import { formatDateTime, formatRelative } from '@/lib/format';

type DialogState = 'none' | 'edit' | 'role' | 'status' | 'delete';

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser, canManageUsers } = useAuth();

  const [dialog, setDialog] = useState<DialogState>('none');

  const { data, isLoading, isError, error, refetch } = useUserQuery(id);
  const activityQuery = useUserActivityQuery(id, { page: 1, limit: 10 });

  const updateUser = useUpdateUser();
  const updateRole = useUpdateUserRole();
  const updateStatus = useUpdateUserStatus();
  const deleteUser = useDeleteUser();

  const user = data?.user;
  useDocumentTitle(user ? user.name : 'User details');

  const closeDialog = (): void => setDialog('none');
  const isSelf = Boolean(user && currentUser && user._id === currentUser._id);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-32" />
        <Card>
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
            <Skeleton className="size-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-64" />
            </div>
          </CardContent>
        </Card>
        <StatGridSkeleton count={4} />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="space-y-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/admin/users">
            <ArrowLeft className="size-4" />
            Back to users
          </Link>
        </Button>
        <ErrorState
          error={error}
          title="User not found"
          description="This account may have been deleted, or the link is incorrect."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const facts = [
    { icon: Mail, label: 'Email address', value: user.email },
    { icon: MapPin, label: 'City / Area', value: user.location || 'Not provided' },
    { icon: Fingerprint, label: 'User ID', value: user._id, mono: true },
    { icon: Clock, label: 'Last sign-in', value: formatRelative(user.lastLogin) },
    { icon: CalendarDays, label: 'Member since', value: formatDateTime(user.createdAt) },
  ];

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/admin/users">
          <ArrowLeft className="size-4" />
          Back to users
        </Link>
      </Button>

      <PageHeader
        title={user.name}
        description={`${ROLE_DESCRIPTION[user.role]}`}
        actions={
          canManageUsers ? (
            <>
              <Button variant="outline" onClick={() => setDialog('edit')}>
                <Pencil className="size-4" />
                Edit
              </Button>
              <Button variant="outline" onClick={() => setDialog('role')} disabled={isSelf}>
                <Shield className="size-4" />
                Change role
              </Button>
              <Button
                variant="outline"
                onClick={() => setDialog('status')}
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
              </Button>
              <Button variant="destructive" onClick={() => setDialog('delete')} disabled={isSelf}>
                <Trash2 className="size-4" />
                Delete
              </Button>
            </>
          ) : null
        }
      />

      {/* Identity card */}
      <Card>
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <UserAvatar name={user.name} avatar={user.avatar} className="size-20 text-lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="truncate text-xl font-semibold">{user.name}</h2>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <RoleBadge role={user.role} />
              <StatusBadge status={user.status} />
              {isSelf && <span className="text-xs text-muted-foreground">This is your account</span>}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Account details</CardTitle>
            <CardDescription>Stored record for this user</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-4">
              {facts.map(({ icon: Icon, label, value, mono }, index) => (
                <div key={label}>
                  {index > 0 && <Separator className="mb-4" />}
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-xs text-muted-foreground">{label}</dt>
                      <dd
                        className={
                          mono ? 'break-all font-mono text-xs' : 'truncate text-sm font-medium'
                        }
                      >
                        {value}
                      </dd>
                    </div>
                  </div>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        {/* Activity */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Activity history</CardTitle>
            <CardDescription>The 10 most recent events for this account</CardDescription>
          </CardHeader>
          <CardContent>
            {activityQuery.isLoading ? (
              <ListSkeleton rows={6} />
            ) : activityQuery.isError ? (
              <ErrorState
                error={activityQuery.error}
                title="Unable to load activity"
                onRetry={() => void activityQuery.refetch()}
                className="border-0"
              />
            ) : (activityQuery.data?.items.length ?? 0) === 0 ? (
              <EmptyState
                title="No recorded activity"
                description="Nothing has been logged for this account yet."
                className="border-0"
              />
            ) : (
              <ActivityFeed items={activityQuery.data?.items ?? []} hideActor />
            )}
          </CardContent>
        </Card>
      </div>

      {/* ------------------------------------------------------------ Dialogs */}
      <UserFormDialog
        open={dialog === 'edit'}
        onOpenChange={(open) => !open && closeDialog()}
        user={user}
        currentUserId={currentUser?._id}
        submitting={updateUser.isPending}
        onCreate={() => undefined}
        onUpdate={(userId, payload) =>
          updateUser.mutate({ id: userId, payload }, { onSuccess: closeDialog })
        }
      />

      <ChangeRoleDialog
        open={dialog === 'role'}
        onOpenChange={(open) => !open && closeDialog()}
        user={user}
        submitting={updateRole.isPending}
        onConfirm={(userId, role) =>
          updateRole.mutate({ id: userId, role }, { onSuccess: closeDialog })
        }
      />

      <ConfirmDialog
        open={dialog === 'status'}
        onOpenChange={(open) => !open && closeDialog()}
        title={user.status === 'ACTIVE' ? 'Deactivate this user?' : 'Activate this user?'}
        description={
          user.status === 'ACTIVE' ? (
            <>
              <span className="font-medium text-foreground">{user.name}</span> will be signed out
              and blocked from signing in until reactivated.
            </>
          ) : (
            <>
              <span className="font-medium text-foreground">{user.name}</span> will regain access to
              the portal immediately.
            </>
          )
        }
        confirmLabel={user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        destructive={user.status === 'ACTIVE'}
        loading={updateStatus.isPending}
        onConfirm={() =>
          updateStatus.mutate(
            { id: user._id, status: user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' },
            { onSuccess: closeDialog },
          )
        }
      />

      <ConfirmDialog
        open={dialog === 'delete'}
        onOpenChange={(open) => !open && closeDialog()}
        title="Delete this user?"
        description={
          <>
            <span className="font-medium text-foreground">{user.name}</span> ({user.email}) will be
            permanently removed. This cannot be undone — their activity log entries are retained for
            audit purposes.
          </>
        }
        confirmLabel="Delete user"
        destructive
        loading={deleteUser.isPending}
        onConfirm={() =>
          deleteUser.mutate(user._id, {
            onSuccess: () => {
              closeDialog();
              navigate('/admin/users', { replace: true });
            },
          })
        }
      />
    </div>
  );
}
