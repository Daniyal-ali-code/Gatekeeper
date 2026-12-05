import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from '@/lib/chartTheme';
import { ACTION_LABEL } from '@/lib/constants';
import type { ActivityAction } from '@/types';

interface ActivityBreakdownChartProps {
  data: Array<{ action: string; count: number }>;
  className?: string;
}

/**
 * Ranked event counts. This is a magnitude comparison, not a set of identities,
 * so all bars share one hue — colouring by rank would imply a meaning the data
 * does not carry.
 */
export function ActivityBreakdownChart({ data, className }: ActivityBreakdownChartProps) {
  const theme = useChartTheme();

  const chartData = data.map((entry) => ({
    ...entry,
    label: ACTION_LABEL[entry.action as ActivityAction] ?? entry.action,
  }));

  return (
    <ChartCard
      title="Activity breakdown"
      description="Most frequent events over the last 30 days"
      className={className}
      tableData={chartData}
      tableColumns={[
        { key: 'label', label: 'Event' },
        { key: 'count', label: 'Count', numeric: true },
      ]}
    >
      <ResponsiveContainer width="100%" height={Math.max(220, chartData.length * 38)}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
          barCategoryGap="26%"
        >
          <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: theme.axis }}
          />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={148}
          />
          <Tooltip
            cursor={{ fill: theme.grid, fillOpacity: 0.5 }}
            content={<ChartTooltip nameFormatter={() => 'Events'} />}
          />
          <Bar
            dataKey="count"
            name="Events"
            fill={theme.primary}
            radius={[0, 4, 4, 0]}
            maxBarSize={22}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
