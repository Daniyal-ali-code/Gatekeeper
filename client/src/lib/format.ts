import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = typeof value === 'string' ? parseISO(value) : value;
  return isValid(date) ? date : null;
}

/** "12 Mar 2026" */
export function formatDate(value: string | Date | null | undefined, fallback = '—'): string {
  const date = toDate(value);
  return date ? format(date, 'd MMM yyyy') : fallback;
}

/** "12 Mar 2026, 14:05" */
export function formatDateTime(value: string | Date | null | undefined, fallback = '—'): string {
  const date = toDate(value);
  return date ? format(date, "d MMM yyyy, HH:mm") : fallback;
}

/** "3 hours ago" */
export function formatRelative(value: string | Date | null | undefined, fallback = 'Never'): string {
  const date = toDate(value);
  return date ? formatDistanceToNow(date, { addSuffix: true }) : fallback;
}

/** "Mar 12" — compact axis label for charts. */
export function formatChartDate(value: string): string {
  const date = toDate(value);
  return date ? format(date, 'MMM d') : value;
}

/** 12345 → "12,345" */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-PK').format(value);
}

/** 1234 → "1.2k" — used in dense stat tiles. */
export function formatCompact(value: number): string {
  return new Intl.NumberFormat('en-PK', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function formatPercent(value: number, fractionDigits = 0): string {
  return `${value.toFixed(fractionDigits)}%`;
}

/** "Ayesha Siddiqui" → "AM" */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Percentage change between two values, guarding against divide-by-zero. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}
