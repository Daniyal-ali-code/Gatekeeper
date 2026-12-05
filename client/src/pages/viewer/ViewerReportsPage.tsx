import { Download, FileBarChart } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { RoleBadge } from '@/components/common/RoleBadge';
import { StatGridSkeleton } from '@/components/common/Skeletons';
import { StatCard } from '@/components/common/StatCard';
import { ErrorState } from '@/components/common/StateViews';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useOverviewQuery } from '@/hooks/useAnalytics';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ACTION_LABEL, ROLE_LABEL } from '@/lib/constants';
import { formatNumber, formatPercent } from '@/lib/format';
import type { ActivityAction, UserRole } from '@/types';

/** Convert a row set into a CSV blob and hand it to the browser to download. */
function downloadCsv(filename: string, rows: Array<Record<string, string | number>>): void {
  if (rows.length === 0) return;

  const headers = Object.keys(rows[0]);
  const escape = (value: string | number): string => {
    const text = String(value);
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((header) => escape(row[header])).join(',')),
  ].join('\n');

  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ViewerReportsPage() {
  useDocumentTitle('Reports');

  const { data, isLoading, isError, error, refetch } = useOverviewQuery(90);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Reports" description="Loading your reports…" />
        <StatGridSkeleton count={4} />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="space-y-6">
        <PageHeader title="Reports" />
        <ErrorState
          error={error}
          title="Unable to load reports"
          description="We could not retrieve the report data. Please try again."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { stats, usersByRole, usersByStatus, activityBreakdown, userGrowth } = data;

  const roleRows = usersByRole.map((entry) => ({
    role: ROLE_LABEL[entry.role as UserRole],
    users: entry.count,
    share: stats.totalUsers > 0 ? (entry.count / stats.totalUsers) * 100 : 0,
  }));

  const statusRows = usersByStatus.map((entry) => ({
    status: entry.status === 'ACTIVE' ? 'Active' : 'Inactive',
    users: entry.count,
    share: stats.totalUsers > 0 ? (entry.count / stats.totalUsers) * 100 : 0,
  }));

  const totalEvents = activityBreakdown.reduce((sum, entry) => sum + entry.count, 0);
  const eventRows = activityBreakdown.map((entry) => ({
    event: ACTION_LABEL[entry.action as ActivityAction] ?? entry.action,
    count: entry.count,
    share: totalEvents > 0 ? (entry.count / totalEvents) * 100 : 0,
  }));

  const handleExport = (): void => {
    downloadCsv(
      `nexus-report-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { section: 'Summary', metric: 'Total users', value: stats.totalUsers },
        { section: 'Summary', metric: 'Active users', value: stats.activeUsers },
        { section: 'Summary', metric: 'Inactive users', value: stats.inactiveUsers },
        { section: 'Summary', metric: 'New users (30 days)', value: stats.newUsersLast30Days },
        { section: 'Summary', metric: 'Sign-ins (7 days)', value: stats.loginsLast7Days },
        ...roleRows.map((row) => ({ section: 'By role', metric: row.role, value: row.users })),
        ...statusRows.map((row) => ({ section: 'By status', metric: row.status, value: row.users })),
        ...eventRows.map((row) => ({ section: 'By event', metric: row.event, value: row.count })),
      ],
    );
    toast.success('Report exported as CSV.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Summary tables over the last 90 days, generated from live database queries."
        actions={
          <Button variant="outline" onClick={handleExport}>
            <Download className="size-4" />
            Export CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers} hint="All accounts" icon={FileBarChart} tone="primary" />
        <StatCard
          label="New (30 days)"
          value={stats.newUsersLast30Days}
          hint="Recently joined"
          icon={FileBarChart}
          tone="success"
        />
        <StatCard
          label="Sign-ins (7 days)"
          value={stats.loginsLast7Days}
          hint="Authentication events"
          icon={FileBarChart}
          tone="violet"
        />
        <StatCard
          label="Events (30 days)"
          value={totalEvents}
          hint="All recorded actions"
          icon={FileBarChart}
          tone="teal"
        />
      </div>

      {/* Role breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Users by role</CardTitle>
          <CardDescription>How access is distributed across the directory</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="table-scroll">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Users</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roleRows.map((row, index) => (
                  <TableRow key={row.role}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <RoleBadge role={usersByRole[index].role} />
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatNumber(row.users)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatPercent(row.share)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Status breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Users by status</CardTitle>
          <CardDescription>Active versus deactivated accounts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="table-scroll">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Users</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {statusRows.map((row) => (
                  <TableRow key={row.status}>
                    <TableCell className="font-medium">{row.status}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatNumber(row.users)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatPercent(row.share)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Event breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Events by type</CardTitle>
          <CardDescription>The most frequent recorded actions in the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="table-scroll">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead className="text-right">Count</TableHead>
                  <TableHead className="text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {eventRows.map((row) => (
                  <TableRow key={row.event}>
                    <TableCell className="font-medium">{row.event}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatNumber(row.count)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatPercent(row.share)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Growth */}
      <Card>
        <CardHeader>
          <CardTitle>Growth summary</CardTitle>
          <CardDescription>Signups over the reporting window</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-6 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted-foreground">New accounts (90 days)</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">
                {formatNumber(userGrowth.reduce((sum, point) => sum + point.newUsers, 0))}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Busiest day</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">
                {formatNumber(Math.max(0, ...userGrowth.map((point) => point.newUsers)))}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Current total</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">
                {formatNumber(userGrowth.at(-1)?.cumulative ?? stats.totalUsers)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
