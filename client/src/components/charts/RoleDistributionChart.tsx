import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { ROLE_SERIES_INDEX, useChartTheme } from '@/lib/chartTheme';
import { ROLE_LABEL } from '@/lib/constants';
import { formatNumber } from '@/lib/format';
import type { UserRole } from '@/types';

interface RoleDistributionChartProps {
  data: Array<{ role: UserRole; count: number }>;
  className?: string;
}

/**
 * Composition of accounts by role.
 *
 * Colour is assigned from the role's fixed slot (never from its rank), so a
 * role keeps the same colour across every chart and filtering never repaints
 * the survivors. Every slice is directly labelled in the legend with its own
 * value, which is also the required relief for the aqua slot's light-mode
 * contrast.
 */
export function RoleDistributionChart({ data, className }: RoleDistributionChartProps) {
  const theme = useChartTheme();

  const total = data.reduce((sum, entry) => sum + entry.count, 0);
  const chartData = data.map((entry) => ({
    ...entry,
    label: ROLE_LABEL[entry.role],
    color: theme.series[ROLE_SERIES_INDEX[entry.role]],
  }));

  return (
    <ChartCard
      title="Users by role"
      description="How access is distributed across the organisation"
      className={className}
      tableData={chartData}
      tableColumns={[
        { key: 'label', label: 'Role' },
        { key: 'count', label: 'Users', numeric: true },
      ]}
    >
      {/* h-full + centring so the donut sits in the middle of the card when a
          taller chart shares its grid row. */}
      <div className="flex h-full flex-col items-center justify-center gap-6 sm:flex-row sm:justify-around">
        <div className="relative">
          <ResponsiveContainer width={200} height={200}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="count"
                nameKey="label"
                innerRadius={62}
                outerRadius={92}
                // 2px of surface between segments keeps adjacent fills apart.
                paddingAngle={2}
                strokeWidth={2}
                stroke={theme.surface}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.role} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          {/* Hero figure in the donut hole — the headline this chart supports. */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight">{formatNumber(total)}</span>
            <span className="text-xs text-muted-foreground">total users</span>
          </div>
        </div>

        <ul className="w-full space-y-3 sm:w-auto sm:min-w-[160px]">
          {chartData.map((entry) => (
            <li key={entry.role} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 text-sm">
                <span
                  className="size-2.5 rounded-[3px]"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden
                />
                <span className="text-muted-foreground">{entry.label}</span>
              </span>
              <span className="text-sm font-semibold tabular-nums">
                {formatNumber(entry.count)}
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  {total > 0 ? `${Math.round((entry.count / total) * 100)}%` : '0%'}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
