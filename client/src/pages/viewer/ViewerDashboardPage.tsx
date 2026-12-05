import { Link } from 'react-router-dom';
import { Activity, ArrowRight, CheckCircle2, Eye, LogIn, Shield, Users, UserX } from 'lucide-react';
import { LoginActivityChart } from '@/components/charts/LoginActivityChart';
import { RoleDistributionChart } from '@/components/charts/RoleDistributionChart';
import { StatusBreakdownChart } from '@/components/charts/StatusBreakdownChart';
import { UserGrowthChart } from '@/components/charts/UserGrowthChart';
import { ActivityFeed } from '@/components/common/ActivityFeed';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleBadge } from '@/components/common/RoleBadge';
import { ChartSkeleton, StatGridSkeleton } from '@/components/common/Skeletons';
import { StatCard } from '@/components/common/StatCard';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { UserCell } from '@/components/common/UserAvatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useOverviewQuery } from '@/hooks/useAnalytics';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatRelative } from '@/lib/format';

/** Read-only mirror of the admin dashboard. No mutation controls are rendered. */
export default function ViewerDashboardPage() {
  useDocumentTitle('Dashboard');

  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useOverviewQuery(30);
  const firstName = user?.name.split(' ')[0] ?? 'there';

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Welcome, ${firstName}`} description="Loading the latest figures…" />
        <StatGridSkeleton count={4} />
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
        <PageHeader title={`Welcome, ${firstName}`} />
        <ErrorState
          error={error}
          title="Unable to load the dashboard"
          description="We could not retrieve the analytics. Please try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { stats, usersByRole, userGrowth, loginActivity, recentUsers, recentActivity } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${firstName}`}
        description="A read-only view of the organisation, pulled live from the database."
        actions={
          <Button asChild variant="outline">
            <Link to="/viewer/reports">
              View reports
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        }
      />

      <Alert variant="info">
        <Eye />
        <AlertTitle>Read-only access</AlertTitle>
        <AlertDescription>
          Your role lets you view dashboards, users, reports, analytics and activity. Creating,
          editing and deleting are blocked in the interface and refused by the server.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers} hint="All accounts" icon={Users} tone="primary" />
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
        <StatCard label="Inactive users" value={stats.inactiveUsers} hint="Deactivated" icon={UserX} tone="warning" />
        <StatCard
          label="Sign-ins this week"
          value={stats.loginsLast7Days}
          hint={`${stats.activityLast24Hours} events today`}
          icon={LogIn}
          tone="violet"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Administrators" value={stats.adminCount} hint="Full access" icon={Shield} tone="violet" />
        <StatCard label="Members" value={stats.userCount} hint="Standard access" icon={Users} tone="primary" />
        <StatCard label="Viewers" value={stats.viewerCount} hint="Read-only access" icon={Eye} tone="teal" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <UserGrowthChart data={userGrowth} />
        <LoginActivityChart data={loginActivity} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RoleDistributionChart data={usersByRole} />
        <StatusBreakdownChart active={stats.activeUsers} inactive={stats.inactiveUsers} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle>Newest members</CardTitle>
              <CardDescription>The five most recently created accounts</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/viewer/users">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex-1">
            {recentUsers.length === 0 ? (
              <EmptyState title="No users yet" className="border-0" />
            ) : (
              <ul className="space-y-4">
                {recentUsers.map((recent) => (
                  <li key={recent._id} className="flex items-center justify-between gap-3">
                    <UserCell name={recent.name} email={recent.email} avatar={recent.avatar} />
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
              <Link to="/viewer/activity">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex-1">
            {recentActivity.length === 0 ? (
              <EmptyState title="No activity yet" className="border-0" />
            ) : (
              <ActivityFeed items={recentActivity} />
            )}
          </CardContent>
        </Card>
      </div>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Activity className="size-3.5" aria-hidden />
        All figures are aggregated live from MongoDB — nothing on this page is hard-coded.
      </p>
    </div>
  );
}
