import { useThemeStore } from '@/store/theme.store';

/**
 * Data-visualisation palette.
 *
 * These are NOT the UI accent colours (`brand-*` in tailwind.config.js) — they
 * are a separate categorical palette chosen for colour-vision-deficiency
 * safety and validated against this app's actual chart surfaces:
 *
 *   light (#ffffff): CVD ΔE 9.2 worst pair, normal-vision ΔE 24.0
 *   dark  (#0e1525): CVD ΔE 9.4 worst pair, normal-vision ΔE 20.9
 *
 * Only three categorical slots are defined on purpose. Three is the number that
 * clears the all-pairs floors in both modes; any chart needing more folds the
 * tail into "Other" or switches to a single-hue magnitude encoding.
 *
 * Slot order is fixed and assigned by entity, never by rank — filtering a
 * series out must never repaint the survivors.
 *
 * On the light surface slot 3 (aqua) sits at 2.82:1, below the 3:1 bar, so
 * every chart using it ships direct labels or a table view as relief.
 */
export interface ChartTheme {
  /** Fixed categorical slots. Index by entity identity, never by position. */
  series: [string, string, string];
  /** Single-hue colour for one-series magnitude charts. */
  primary: string;
  /** Neutral fill for "absent / inactive" segments. */
  neutral: string;
  grid: string;
  axis: string;
  /** Axis tick + label ink. */
  mutedInk: string;
  ink: string;
  surface: string;
  border: string;
}

const LIGHT: ChartTheme = {
  series: ['#2a78d6', '#eb6834', '#1baf7a'],
  primary: '#2a78d6',
  neutral: '#cbd5e1',
  grid: '#e5e7eb',
  axis: '#cbd5e1',
  mutedInk: '#6b7280',
  ink: '#0f172a',
  surface: '#ffffff',
  border: '#e5e7eb',
};

const DARK: ChartTheme = {
  series: ['#3987e5', '#d95926', '#199e70'],
  primary: '#3987e5',
  neutral: '#475569',
  grid: '#222f44',
  axis: '#334155',
  mutedInk: '#94a3b8',
  ink: '#f8fafc',
  surface: '#0e1525',
  border: '#222f44',
};

/**
 * Recharts receives concrete colour strings rather than `var(--x)` because
 * SVG paint attributes are not a reliable place to resolve custom properties.
 */
export function useChartTheme(): ChartTheme {
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  return resolvedTheme === 'dark' ? DARK : LIGHT;
}

/** Role → fixed categorical slot, so a role keeps its colour on every chart. */
export const ROLE_SERIES_INDEX = { ADMIN: 0, USER: 1, VIEWER: 2 } as const;
