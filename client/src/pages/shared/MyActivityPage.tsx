import { useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { ActivityIcon } from '@/components/common/ActivityFeed';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { ListSkeleton } from '@/components/common/Skeletons';
import { EmptyState, ErrorState } from '@/components/common/StateViews';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useMyActivityQuery } from '@/hooks/useActivity';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ACTION_LABEL } from '@/lib/constants';
import { formatDateTime, formatRelative } from '@/lib/format';

/**
 * The signed-in user's own history. Available to every role — it hits
 * `/activity/me`, which is scoped to the caller on the server.
 */
export default function MyActivityPage() {
  useDocumentTitle('Your activity');

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);

  const { data, isLoading, isFetching, isError, error, refetch } = useMyActivityQuery({
    page,
    limit,
  });

  const items = data?.items ?? [];
  const pagination = data?.pagination;

  const renderBody = () => {
    if (isLoading) return <ListSkeleton rows={8} />;

    if (isError) {
      return (
        <ErrorState
          error={error}
          title="Unable to load your activity"
          description="We could not fetch your history. Please try again."
          onRetry={() => void refetch()}
          className="border-0"
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          title="No activity yet"
          description="Your sign-ins and account changes will be recorded here."
          className="border-0"
        />
      );
    }

    return (
      <ul className="divide-y">
        {items.map((item) => (
          <li key={item._id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
            <ActivityIcon action={item.action} />

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium leading-snug">{item.description}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span className="rounded bg-muted px-1.5 py-0.5 font-medium">
                  {ACTION_LABEL[item.action] ?? item.action}
                </span>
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
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your activity"
        description="Everything recorded against your account, newest first."
        actions={
          <Button
            variant="outline"
            size="icon"
            onClick={() => void refetch()}
            disabled={isFetching}
            aria-label="Refresh your activity"
          >
            <RefreshCw className={isFetching ? 'size-4 animate-spin' : 'size-4'} />
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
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
        <ShieldCheck className="size-3.5" aria-hidden />
        You can only see your own activity. Administrators see the full system-wide log.
      </p>
    </div>
  );
}
