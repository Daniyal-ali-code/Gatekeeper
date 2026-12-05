import { Link } from 'react-router-dom';
import { Check, Eye, Shield, ShieldCheck, Users, X } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatGridSkeleton } from '@/components/common/Skeletons';
import { StatCard } from '@/components/common/StatCard';
import { ErrorState } from '@/components/common/StateViews';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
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
import { PERMISSION_MATRIX, ROLE_DESCRIPTION } from '@/lib/constants';
import type { UserRole } from '@/types';

const ROLE_COLUMNS: Array<{ role: UserRole; label: string; icon: typeof Shield }> = [
  { role: 'ADMIN', label: 'Admin', icon: Shield },
  { role: 'USER', label: 'Member', icon: Users },
  { role: 'VIEWER', label: 'Viewer', icon: Eye },
];

export default function AdminRolesPage() {
  useDocumentTitle('Roles');

  const { data, isLoading, isError, error, refetch } = useOverviewQuery(30);
  const counts = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & permissions"
        description="The access model this system enforces, and how many accounts hold each role."
      />

      <Alert variant="info">
        <ShieldCheck />
        <AlertTitle>Enforced on the server</AlertTitle>
        <AlertDescription>
          This matrix is not documentation of intent — it mirrors the middleware guarding each
          endpoint. A request that violates it is rejected with 401 or 403 regardless of what the
          interface shows.
        </AlertDescription>
      </Alert>

      {/* Live role counts */}
      {isLoading ? (
        <StatGridSkeleton count={3} />
      ) : isError ? (
        <ErrorState
          error={error}
          title="Unable to load role counts"
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Administrators"
            value={counts?.adminCount ?? 0}
            hint="Full system access"
            icon={Shield}
            tone="violet"
          />
          <StatCard
            label="Members"
            value={counts?.userCount ?? 0}
            hint="Standard portal access"
            icon={Users}
            tone="primary"
          />
          <StatCard
            label="Viewers"
            value={counts?.viewerCount ?? 0}
            hint="Read-only access"
            icon={Eye}
            tone="teal"
          />
        </div>
      )}

      {/* Role descriptions */}
      <div className="grid gap-4 lg:grid-cols-3">
        {ROLE_COLUMNS.map(({ role, label, icon: Icon }) => (
          <Card key={role}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <CardTitle>{label}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{ROLE_DESCRIPTION[role]}</p>
              <ul className="space-y-2">
                {PERMISSION_MATRIX.filter((row) => row.roles[role]).map((row) => (
                  <li key={row.capability} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    <span className="text-muted-foreground">{row.capability}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Permission matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Permission matrix</CardTitle>
          <CardDescription>Every guarded capability and the roles that hold it</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="table-scroll">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[240px]">Capability</TableHead>
                  {ROLE_COLUMNS.map(({ role, label }) => (
                    <TableHead key={role} className="text-center">
                      {label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {PERMISSION_MATRIX.map((row) => (
                  <TableRow key={row.capability}>
                    <TableCell>
                      <p className="font-medium">{row.capability}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{row.description}</p>
                    </TableCell>
                    {ROLE_COLUMNS.map(({ role }) => (
                      <TableCell key={role} className="text-center">
                        {row.roles[role] ? (
                          <>
                            <Check className="mx-auto size-5 text-success" aria-hidden />
                            <span className="sr-only">Allowed</span>
                          </>
                        ) : (
                          <>
                            <X className="mx-auto size-5 text-muted-foreground/40" aria-hidden />
                            <span className="sr-only">Not allowed</span>
                          </>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium">Need to change someone's role?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Role changes take effect on the user's next request and are written to the audit log.
            </p>
          </div>
          <Button asChild>
            <Link to="/admin/users">Go to users</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
