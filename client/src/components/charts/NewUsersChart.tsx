import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from '@/lib/chartTheme';
import { formatChartDate, formatDate } from '@/lib/format';

interface NewUsersChartProps {
  data: Array<{ date: string; newUsers: number; cumulative: number }>;
  className?: string;
}

/**
 * Daily signups. Deliberately a separate chart from cumulative growth rather
 * than a second axis on it — two measures at different scales never share one
 * plot.
 */
export function NewUsersChart({ data, className }: NewUsersChartProps) {
  const theme = useChartTheme();

  return (
    <ChartCard
      title="New signups"
      description="Accounts created per day"
      className={className}
      tableData={data}
      tableColumns={[
        { key: 'date', label: 'Date', format: (value) => formatDate(String(value)) },
        { key: 'newUsers', label: 'New users', numeric: true },
      ]}
    >
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="24%">
          <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatChartDate}
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: theme.axis }}
            minTickGap={24}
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
                nameFormatter={() => 'New users'}
              />
            }
          />
          <Bar dataKey="newUsers" name="New users" fill={theme.primary} radius={[4, 4, 0, 0]} maxBarSize={30} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
