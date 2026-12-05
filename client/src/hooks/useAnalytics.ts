import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics.service';

export const analyticsKeys = {
  all: ['analytics'] as const,
  overview: (days: number) => [...analyticsKeys.all, 'overview', days] as const,
  me: () => [...analyticsKeys.all, 'me'] as const,
};

/** Organisation-wide metrics — Admin and Viewer. */
export function useOverviewQuery(days = 30) {
  return useQuery({
    queryKey: analyticsKeys.overview(days),
    queryFn: () => analyticsService.overview(days),
    staleTime: 30_000,
  });
}

/** The signed-in user's personal metrics. */
export function useMyDashboardQuery() {
  return useQuery({
    queryKey: analyticsKeys.me(),
    queryFn: () => analyticsService.myDashboard(),
    staleTime: 30_000,
  });
}
