import { request } from './api';
import type { DashboardOverview, UserDashboard } from '@/types';

export const analyticsService = {
  /** Org-wide analytics — Admin and Viewer. */
  overview(days = 30): Promise<DashboardOverview> {
    return request<DashboardOverview>({ url: '/analytics/overview', method: 'GET', params: { days } });
  },

  /** Personal dashboard, scoped to the caller. */
  myDashboard(): Promise<UserDashboard> {
    return request<UserDashboard>({ url: '/analytics/me', method: 'GET' });
  },
};
