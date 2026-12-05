import { useState, type ReactNode } from 'react';
import { Table2, TrendingUp } from 'lucide-react';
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
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';

export interface TableViewColumn {
  key: string;
  label: string;
  /** Right-aligned + tabular figures when the column holds numbers. */
  numeric?: boolean;
  format?: (value: unknown) => string;
}

interface ChartCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /**
   * Rows behind the chart. Supplying them adds a chart/table toggle, which is
   * the accessibility relief for colours below the 3:1 contrast bar and the
   * fallback for anyone who cannot read the plot.
   */
  // `readonly object[]` rather than an index-signature type so any interface
  // (SeriesPoint, growth rows, …) can be passed without a cast at the call site.
  tableData?: readonly object[];
  tableColumns?: TableViewColumn[];
}

export function ChartCard({
  title,
  description,
  action,
  children,
  className,
  tableData,
  tableColumns,
}: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);
  const canToggle = Boolean(tableData?.length && tableColumns?.length);

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div className="min-w-0 space-y-1">
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {action}
          {canToggle && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowTable((value) => !value)}
              aria-label={showTable ? 'Show chart' : 'Show data table'}
              title={showTable ? 'Show chart' : 'Show data table'}
            >
              {showTable ? <TrendingUp className="size-4" /> : <Table2 className="size-4" />}
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        {showTable && canToggle ? (
          <div className="max-h-[320px] overflow-auto rounded-md border">
            <Table>
              <TableHeader className="sticky top-0 bg-card">
                <TableRow>
                  {tableColumns?.map((column) => (
                    <TableHead key={column.key} className={cn(column.numeric && 'text-right')}>
                      {column.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableData?.map((row, index) => (
                  <TableRow key={index}>
                    {tableColumns?.map((column) => {
                      const value = (row as Record<string, unknown>)[column.key];
                      return (
                        <TableCell
                          key={column.key}
                          className={cn(column.numeric && 'text-right tabular-nums')}
                        >
                          {column.format
                            ? column.format(value)
                            : typeof value === 'number'
                              ? formatNumber(value)
                              : String(value ?? '—')}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}
