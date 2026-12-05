import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from '@/lib/chartTheme';
import { formatChartDate, formatDate } from '@/lib/format';
import type { SeriesPoint } from '@/types';

interface LoginActivityChartProps {
  data: SeriesPoint[];
  title?: string;
  description?: string;
  className?: string;
}

/** Daily sign-in counts — one series, so a single hue with no legend. */
export function LoginActivityChart({
  data,
  title = 'Login activity',
  description = 'Sign-ins per day over the last 14 days',
  className,
}: LoginActivityChartProps) {
  const theme = useChartTheme();

  return (
    <ChartCard
      title={title}
      description={description}
      className={className}
      tableData={data}
      tableColumns={[
        { key: 'date', label: 'Date', format: (value) => formatDate(String(value)) },
        { key: 'value', label: 'Sign-ins', numeric: true },
      ]}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="28%">
          <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatChartDate}
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: theme.axis }}
            minTickGap={16}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <Tooltip
            cursor={{ fill: theme.grid, fillOpacity: 0.5 }}
            content={
              <ChartTooltip
                labelFormatter={(label) => formatDate(String(label))}
                nameFormatter={() => 'Sign-ins'}
              />
            }
          />
          <Bar
            dataKey="value"
            name="Sign-ins"
            fill={theme.primary}
            // Rounded top corners only — the bar stays anchored to the baseline.
            radius={[4, 4, 0, 0]}
            maxBarSize={38}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
