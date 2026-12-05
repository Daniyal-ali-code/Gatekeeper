import type { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import * as analyticsService from '../services/analytics.service';

/** Admin + Viewer dashboard: every figure is aggregated live from MongoDB. */
export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const { days } = req.query as unknown as { days: number };
  const overview = await analyticsService.getDashboardOverview(days);
  return sendSuccess(res, overview);
});

/** Per-user dashboard for the User portal. */
export const getMyDashboard = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const dashboard = await analyticsService.getUserDashboard(req.user.id);
  return sendSuccess(res, dashboard);
});
