import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Eye,
  LogIn,
  Shield,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { ActivityFeed } from '@/components/common/ActivityFeed';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleBadge, StatusBadge } from '@/components/common/RoleBadge';
import { ChartSkeleton, StatGridSkeleton } from '@/components/common/Skeletons';
import { StatCard } from '@/components/common/StatCard';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { UserCell } from '@/components/common/UserAvatar';
import { LoginActivityChart } from '@/components/charts/LoginActivityChart';
import { RoleDistributionChart } from '@/components/charts/RoleDistributionChart';
import { StatusBreakdownChart } from '@/components/charts/StatusBreakdownChart';
import { UserGrowthChart } from '@/components/charts/UserGrowthChart';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useOverviewQuery } from '@/hooks/useAnalytics';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatRelative } from '@/lib/format';

export default function AdminDashboardPage() {
  useDocumentTitle('Dashboard');

  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useOverviewQuery(30);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" description="Loading your latest figures…" />
        <StatGridSkeleton count={4} />
        <StatGridSkeleton count={3} />
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Dashboard" />
        <ErrorState
          error={error}
          title="Unable to load the dashboard"
          description="We could not retrieve your analytics. Please try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { stats, usersByRole, userGrowth, loginActivity, recentUsers, recentActivity } = data;
  const firstName = user?.name.split(' ')[0] ?? 'there';

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="A live view of your directory, pulled straight from the database."
        actions={
          <Button asChild>
            <Link to="/admin/users">
              Manage users
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        }
      />

      {/* Headline figures */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={stats.totalUsers}
          hint={`${stats.newUsersLast30Days} joined in the last 30 days`}
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Active users"
          value={stats.activeUsers}
          hint={
            stats.totalUsers > 0
              ? `${Math.round((stats.activeUsers / stats.totalUsers) * 100)}% of all accounts`
              : 'No accounts yet'
          }
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Inactive users"
          value={stats.inactiveUsers}
          hint="Suspended or deactivated"
          icon={UserX}
          tone="warning"
        />
        <StatCard
          label="Events today"
          value={stats.activityLast24Hours}
          hint={`${stats.loginsLast7Days} sign-ins this week`}
          icon={Activity}
          tone="violet"
        />
      </div>

      {/* Role counts */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Administrators" value={stats.adminCount} hint="Full system access" icon={Shield} tone="violet" />
        <StatCard label="Members" value={stats.userCount} hint="Standard portal access" icon={Users} tone="primary" />
        <StatCard label="Viewers" value={stats.viewerCount} hint="Read-only access" icon={Eye} tone="teal" />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <UserGrowthChart data={userGrowth} />
        <LoginActivityChart data={loginActivity} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RoleDistributionChart data={usersByRole} />
        <StatusBreakdownChart active={stats.activeUsers} inactive={stats.inactiveUsers} />
      </div>

      {/* Recent users + activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle>Newest members</CardTitle>
              <CardDescription>The five most recently created accounts</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/users">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex-1">
            {recentUsers.length === 0 ? (
              <EmptyState title="No users yet" description="New accounts will appear here." />
            ) : (
              <ul className="space-y-4">
                {recentUsers.map((recent) => (
                  <li key={recent._id} className="flex items-center justify-between gap-3">
                    <Link
                      to={`/admin/users/${recent._id}`}
                      className="min-w-0 flex-1 rounded transition-opacity hover:opacity-80"
                    >
                      <UserCell name={recent.name} email={recent.email} avatar={recent.avatar} />
                    </Link>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <RoleBadge role={recent.role} />
                      <span className="text-xs text-muted-foreground">
                        {formatRelative(recent.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>The latest events across the system</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/activity">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex-1">
            {recentActivity.length === 0 ? (
              <EmptyState
                title="No activity yet"
                description="Sign-ins and administrative actions will appear here."
              />
            ) : (
              <ActivityFeed items={recentActivity} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { to: '/admin/users', icon: UserPlus, label: 'Manage users', hint: 'Create, edit, remove' },
              { to: '/admin/roles', icon: Shield, label: 'Review roles', hint: 'Permission matrix' },
              { to: '/admin/activity', icon: LogIn, label: 'Audit log', hint: 'Every recorded event' },
              { to: '/admin/settings', icon: Activity, label: 'Settings', hint: 'Application config' },
            ].map(({ to, icon: Icon, label, hint }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 rounded-lg border p-4 transition-colors hover:border-primary/40 hover:bg-accent"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-[18px]" aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{label}</p>
                  <p className="truncate text-xs text-muted-foreground">{hint}</p>
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <StatusBadge status="ACTIVE" className="scale-90" />
        All figures are aggregated live from MongoDB — nothing on this page is hard-coded.
      </p>
    </div>
  );
}
