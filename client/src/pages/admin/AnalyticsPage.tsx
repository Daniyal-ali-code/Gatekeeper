import { useState } from 'react';
import { Activity, LogIn, TrendingUp, UserPlus, Users } from 'lucide-react';
import { ActivityBreakdownChart } from '@/components/charts/ActivityBreakdownChart';
import { LoginActivityChart } from '@/components/charts/LoginActivityChart';
import { NewUsersChart } from '@/components/charts/NewUsersChart';
import { RoleDistributionChart } from '@/components/charts/RoleDistributionChart';
import { StatusBreakdownChart } from '@/components/charts/StatusBreakdownChart';
import { UserGrowthChart } from '@/components/charts/UserGrowthChart';
import { PageHeader } from '@/components/common/PageHeader';
import { ChartSkeleton, StatGridSkeleton } from '@/components/common/Skeletons';
import { StatCard } from '@/components/common/StatCard';
import { ErrorState } from '@/components/common/StateViews';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useOverviewQuery } from '@/hooks/useAnalytics';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { formatNumber } from '@/lib/format';

const RANGES = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
] as const;

interface AnalyticsPageProps {
  /** Viewer and admin share this screen; only the copy differs. */
  readOnlyNotice?: boolean;
}

export default function AnalyticsPage({ readOnlyNotice = false }: AnalyticsPageProps) {
  useDocumentTitle('Analytics');

  // The API enforces a minimum window of 7 days.
  const [days, setDays] = useState<number>(30);
  const { data, isLoading, isError, error, refetch } = useOverviewQuery(days);

  const rangeSelector = (
    <Tabs value={String(days)} onValueChange={(value) => setDays(Number(value))}>
      <TabsList>
        {RANGES.map((range) => (
          <TabsTrigger key={range.value} value={range.value}>
            {range.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Analytics" description="Loading your metrics…" actions={rangeSelector} />
        <StatGridSkeleton count={4} />
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Analytics" actions={rangeSelector} />
        <ErrorState
          error={error}
          title="Unable to load analytics"
          description="We could not retrieve your metrics. Please try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { stats, usersByRole, userGrowth, loginActivity, activityBreakdown } = data;

  // Average signups per day over the selected window, from the real series.
  const totalNew = userGrowth.reduce((sum, point) => sum + point.newUsers, 0);
  const averagePerDay = userGrowth.length > 0 ? totalNew / userGrowth.length : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description={
          readOnlyNotice
            ? 'Organisation-wide metrics, aggregated live from the database. Read-only.'
            : 'Organisation-wide metrics, aggregated live from the database.'
        }
        actions={rangeSelector}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers} hint="All accounts" icon={Users} tone="primary" />
        <StatCard
          label={`New in ${days} days`}
          value={totalNew}
          hint={`${formatNumber(Math.round(averagePerDay * 10) / 10)} per day on average`}
          icon={UserPlus}
          tone="success"
        />
        <StatCard
          label="Sign-ins this week"
          value={stats.loginsLast7Days}
          hint="Last 7 days"
          icon={LogIn}
          tone="violet"
        />
        <StatCard
          label="Events today"
          value={stats.activityLast24Hours}
          hint="Last 24 hours"
          icon={Activity}
          tone="teal"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <UserGrowthChart data={userGrowth} />
        <NewUsersChart data={userGrowth} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <LoginActivityChart data={loginActivity} />
        <RoleDistributionChart data={usersByRole} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ActivityBreakdownChart data={activityBreakdown} className="lg:col-span-2" />
        <StatusBreakdownChart active={stats.activeUsers} inactive={stats.inactiveUsers} />
      </div>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <TrendingUp className="size-3.5" aria-hidden />
        Every figure above is computed by MongoDB aggregation at request time.
      </p>
    </div>
  );
}
