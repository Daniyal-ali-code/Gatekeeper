import { useQuery } from '@tanstack/react-query';
import { activityService } from '@/services/activity.service';
import type { ListActivityParams } from '@/types';

export const activityKeys = {
  all: ['activity'] as const,
  list: (params: ListActivityParams) => [...activityKeys.all, 'list', params] as const,
  mine: (params: { page?: number; limit?: number }) => [...activityKeys.all, 'mine', params] as const,
  forUser: (id: string, params: { page?: number; limit?: number }) =>
    [...activityKeys.all, 'user', id, params] as const,
};

/** System-wide audit feed — Admin and Viewer. */
export function useActivityQuery(params: ListActivityParams) {
  return useQuery({
    queryKey: activityKeys.list(params),
    queryFn: () => activityService.list(params),
    placeholderData: (previous) => previous,
    staleTime: 15_000,
  });
}

/** The caller's own history — every role. */
export function useMyActivityQuery(params: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: activityKeys.mine(params),
    queryFn: () => activityService.listMine(params),
    placeholderData: (previous) => previous,
    staleTime: 15_000,
  });
}

export function useUserActivityQuery(userId: string | undefined, params: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: activityKeys.forUser(userId ?? '', params),
    queryFn: () => activityService.listForUser(userId as string, params),
    enabled: Boolean(userId),
    placeholderData: (previous) => previous,
  });
}
