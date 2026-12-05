import type { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import * as activityService from '../services/activity.service';
import type { ListActivityQuery } from '../validators/activity.validator';

/** System-wide audit feed — Admin and Viewer only (read-only for both). */
export const listActivity = asyncHandler(async (req: Request, res: Response) => {
  const { items, pagination } = await activityService.listActivity(
    req.query as unknown as ListActivityQuery,
  );
  return sendSuccess(res, items, { pagination });
});

/** The caller's own activity history — available to every authenticated role. */
export const listMyActivity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const { items, pagination } = await activityService.listActivityForUser(req.user.id, { page, limit });
  return sendSuccess(res, items, { pagination });
});

/** Activity for one user. Admins see anyone; everyone else only themselves. */
export const listUserActivity = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();

  const targetId = req.params.id;
  if (req.user.role !== 'ADMIN' && req.user.role !== 'VIEWER' && targetId !== req.user.id) {
    throw ApiError.forbidden('You can only view your own activity.');
  }

  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const { items, pagination } = await activityService.listActivityForUser(targetId, { page, limit });
  return sendSuccess(res, items, { pagination });
});
