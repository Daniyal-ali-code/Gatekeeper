import { requestPaginated } from './api';
import type { ActivityLog, ListActivityParams, Paginated } from '@/types';

export const activityService = {
  /** System-wide audit feed — Admin and Viewer only. */
  list(params: ListActivityParams = {}): Promise<Paginated<ActivityLog>> {
    return requestPaginated<ActivityLog>({ url: '/activity', method: 'GET', params });
  },

  /** The signed-in user's own history — available to every role. */
  listMine(params: { page?: number; limit?: number } = {}): Promise<Paginated<ActivityLog>> {
    return requestPaginated<ActivityLog>({ url: '/activity/me', method: 'GET', params });
  },

  listForUser(
    userId: string,
    params: { page?: number; limit?: number } = {},
  ): Promise<Paginated<ActivityLog>> {
    return requestPaginated<ActivityLog>({ url: `/activity/user/${userId}`, method: 'GET', params });
  },
};
