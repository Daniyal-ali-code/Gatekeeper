import type { ReactNode } from 'react';
import { formatNumber } from '@/lib/format';

export interface TooltipEntry {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown>;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  /** Formats the heading (usually a date). */
  labelFormatter?: (label: string | number) => ReactNode;
  /** Per-series label override, e.g. "New users". */
  nameFormatter?: (entry: TooltipEntry) => string;
  valueFormatter?: (value: number) => string;
}

/**
 * Shared tooltip for every chart. A coloured swatch sits beside each row so
 * series identity is never carried by the line colour alone.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  nameFormatter,
  valueFormatter = formatNumber,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[9rem] rounded-lg border bg-popover p-3 text-popover-foreground shadow-lg">
      {label !== undefined && (
        <p className="mb-2 text-xs font-medium text-muted-foreground">
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      )}
      <ul className="space-y-1.5">
        {payload.map((entry, index) => (
          <li key={index} className="flex items-center justify-between gap-4 text-sm">
            <span className="flex items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-[3px]"
                style={{ backgroundColor: entry.color }}
                aria-hidden
              />
              <span className="text-muted-foreground">
                {nameFormatter ? nameFormatter(entry) : (entry.name ?? '')}
              </span>
            </span>
            <span className="font-semibold tabular-nums">
              {typeof entry.value === 'number' ? valueFormatter(entry.value) : entry.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
