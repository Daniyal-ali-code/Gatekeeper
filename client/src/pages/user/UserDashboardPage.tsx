import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  KeyRound,
  LogIn,
  Settings,
  UserCircle,
} from 'lucide-react';
import { PersonalActivityChart } from '@/components/charts/PersonalActivityChart';
import { ActivityFeed } from '@/components/common/ActivityFeed';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleBadge, StatusBadge } from '@/components/common/RoleBadge';
import { ChartSkeleton, StatGridSkeleton } from '@/components/common/Skeletons';
import { StatCard } from '@/components/common/StatCard';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useMyDashboardQuery } from '@/hooks/useAnalytics';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatDate, formatRelative } from '@/lib/format';

const QUICK_LINKS = [
  { to: '/user/profile', icon: UserCircle, label: 'Edit profile', hint: 'Name and avatar' },
  { to: '/user/settings', icon: Settings, label: 'Preferences', hint: 'Theme and account' },
  { to: '/user/activity', icon: Activity, label: 'Your activity', hint: 'Full history' },
  { to: '/user/profile', icon: KeyRound, label: 'Change password', hint: 'Security settings' },
];

export default function UserDashboardPage() {
  useDocumentTitle('Dashboard');

  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useMyDashboardQuery();

  const firstName = user?.name.split(' ')[0] ?? 'there';

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Welcome back, ${firstName}`} description="Loading your dashboard…" />
        <StatGridSkeleton count={4} />
        <ChartSkeleton height={240} />
      </div>
    );
  }

  if (isError || !data || !user) {
    return (
      <div className="space-y-6">
        <PageHeader title={`Welcome back, ${firstName}`} />
        <ErrorState
          error={error}
          title="Unable to load your dashboard"
          description="We could not retrieve your account activity. Please try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Your account at a glance."
        actions={
          <Button asChild variant="outline">
            <Link to="/user/profile">
              <UserCircle className="size-4" />
              Edit profile
            </Link>
          </Button>
        }
      />

      {/* Identity */}
      <Card>
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <UserAvatar name={user.name} avatar={user.avatar} className="size-16 text-base" />
          <div className="min-w-0 flex-1 space-y-2">
            <h2 className="truncate text-lg font-semibold">{user.name}</h2>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <RoleBadge role={user.role} />
              <StatusBadge status={user.status} />
            </div>
          </div>

          <div className="w-full shrink-0 sm:w-52">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Profile completeness</span>
              <span className="font-semibold tabular-nums">{data.profileCompletion}%</span>
            </div>
            <Progress
              value={data.profileCompletion}
              className="mt-2"
              aria-label="Profile completeness"
            />
            {data.profileCompletion < 100 && (
              <Link
                to="/user/profile"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Complete your profile
                <ArrowRight className="size-3" />
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Personal stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total actions"
          value={data.totalActions}
          hint="Recorded on your account"
          icon={Activity}
          tone="primary"
        />
        <StatCard
          label="Sign-ins"
          value={data.loginCount}
          hint="All time"
          icon={LogIn}
          tone="violet"
        />
        <StatCard
          label="Account age"
          value={`${data.accountAgeDays}d`}
          hint={`Joined ${formatDate(user.createdAt)}`}
          icon={CalendarDays}
          tone="teal"
        />
        <StatCard
          label="Last sign-in"
          value={formatRelative(data.lastLogin)}
          hint="Most recent session"
          icon={CheckCircle2}
          tone="success"
        />
      </div>

      {/* Activity */}
      <div className="grid gap-4 lg:grid-cols-5">
        <PersonalActivityChart data={data.activityLast30Days} className="lg:col-span-3" />

        <Card className="flex flex-col lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle>Recent events</CardTitle>
              <CardDescription>Your latest account activity</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/user/activity">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="flex-1">
            {data.recentActivity.length === 0 ? (
              <EmptyState
                title="Nothing yet"
                description="Your account events will show up here."
                className="border-0"
              />
            ) : (
              <ActivityFeed items={data.recentActivity} hideActor />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick links */}
      <Card>
        <CardHeader>
          <CardTitle>Quick actions</CardTitle>
          <CardDescription>Common tasks for your account</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_LINKS.map(({ to, icon: Icon, label, hint }) => (
              <Link
                key={label}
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
    </div>
  );
}
