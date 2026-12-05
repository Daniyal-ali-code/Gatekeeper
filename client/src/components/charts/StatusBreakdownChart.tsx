import { ChartCard } from './ChartCard';
import { useChartTheme } from '@/lib/chartTheme';
import { formatNumber } from '@/lib/format';

interface StatusBreakdownChartProps {
  active: number;
  inactive: number;
  className?: string;
}

/**
 * Active vs inactive is a two-part composition of a known whole, so a single
 * stacked meter reads faster and more honestly than a pie. Both segments are
 * labelled with their own value — identity never rests on colour.
 */
export function StatusBreakdownChart({ active, inactive, className }: StatusBreakdownChartProps) {
  const theme = useChartTheme();
  const total = active + inactive;

  const segments = [
    { label: 'Active', value: active, color: theme.primary },
    { label: 'Inactive', value: inactive, color: theme.neutral },
  ];

  return (
    <ChartCard
      title="Account status"
      description="Active versus deactivated accounts"
      className={className}
    >
      <div className="space-y-6 py-2">
        <div>
          <p className="text-3xl font-bold tracking-tight">
            {total > 0 ? `${Math.round((active / total) * 100)}%` : '—'}
          </p>
          <p className="text-sm text-muted-foreground">of accounts are active</p>
        </div>

        {/* 2px surface gap between the two fills keeps them visually separate. */}
        <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-muted">
          {segments.map((segment) =>
            segment.value > 0 ? (
              <div
                key={segment.label}
                className="h-full first:rounded-l-full last:rounded-r-full"
                style={{
                  width: `${total > 0 ? (segment.value / total) * 100 : 0}%`,
                  backgroundColor: segment.color,
                }}
                title={`${segment.label}: ${formatNumber(segment.value)}`}
              />
            ) : null,
          )}
        </div>

        <ul className="grid grid-cols-2 gap-4">
          {segments.map((segment) => (
            <li key={segment.label} className="space-y-1">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <span
                  className="size-2.5 rounded-[3px]"
                  style={{ backgroundColor: segment.color }}
                  aria-hidden
                />
                {segment.label}
              </span>
              <p className="text-xl font-semibold tabular-nums">{formatNumber(segment.value)}</p>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
