import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartCard } from './ChartCard';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from '@/lib/chartTheme';
import { formatChartDate, formatDate } from '@/lib/format';
import type { SeriesPoint } from '@/types';

interface PersonalActivityChartProps {
  data: SeriesPoint[];
  className?: string;
}

/** The signed-in user's own event count per day over the last 30 days. */
export function PersonalActivityChart({ data, className }: PersonalActivityChartProps) {
  const theme = useChartTheme();

  return (
    <ChartCard
      title="Your activity"
      description="Actions recorded on your account over the last 30 days"
      className={className}
      tableData={data}
      tableColumns={[
        { key: 'date', label: 'Date', format: (value) => formatDate(String(value)) },
        { key: 'value', label: 'Actions', numeric: true },
      ]}
    >
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="personal-activity-fill" x1="0" y1="0" x2="0" y2="1">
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
            allowDecimals={false}
            tick={{ fill: theme.mutedInk, fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={40}
          />
          <Tooltip
            cursor={{ stroke: theme.axis, strokeWidth: 1 }}
            content={
              <ChartTooltip
                labelFormatter={(label) => formatDate(String(label))}
                nameFormatter={() => 'Actions'}
              />
            }
          />
          <Area
            type="monotone"
            dataKey="value"
            name="Actions"
            stroke={theme.primary}
            strokeWidth={2}
            fill="url(#personal-activity-fill)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: theme.surface }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
