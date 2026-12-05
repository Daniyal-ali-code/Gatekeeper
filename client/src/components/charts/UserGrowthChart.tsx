import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from '@/lib/chartTheme';
import { formatChartDate, formatCompact, formatDate } from '@/lib/format';

interface UserGrowthChartProps {
  data: Array<{ date: string; newUsers: number; cumulative: number }>;
  className?: string;
}

/**
 * Cumulative account total over time — a single series, so no legend is needed
 * (the title names it) and no second y-axis is introduced for the daily count,
 * which lives in its own chart at its own scale.
 */
export function UserGrowthChart({ data, className }: UserGrowthChartProps) {
  const theme = useChartTheme();

  return (
    <ChartCard
      title="User growth"
      description="Total accounts over the selected period"
      className={className}
      tableData={data}
      tableColumns={[
        { key: 'date', label: 'Date', format: (value) => formatDate(String(value)) },
        { key: 'newUsers', label: 'New', numeric: true },
        { key: 'cumulative', label: 'Total', numeric: true },
      ]}
    >
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="growth-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.primary} stopOpacity={0.28} />
              <stop offset="100%" stopColor={theme.primary} stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid stroke={theme.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={formatChartDate}
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: theme.axis }}
            minTickGap={28}
          />
          <YAxis
            tickFormatter={formatCompact}
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={52}
          />
          <Tooltip
            cursor={{ stroke: theme.axis, strokeWidth: 1 }}
            content={
              <ChartTooltip
                labelFormatter={(label) => formatDate(String(label))}
                nameFormatter={() => 'Total users'}
              />
            }
          />
          <Area
            type="monotone"
            dataKey="cumulative"
            name="Total users"
            stroke={theme.primary}
            strokeWidth={2}
            fill="url(#growth-fill)"
            // Points appear only on hover — a marker on every day would be noise.
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: theme.surface }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
