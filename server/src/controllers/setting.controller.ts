import type { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/apiResponse';
import * as settingService from '../services/setting.service';

export const getSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await settingService.getSettings();
  return sendSuccess(res, { settings: settings.toJSON() });
});

export const updateSettings = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const settings = await settingService.updateSettings(req.body, req.user, req);
  return sendSuccess(res, { settings: settings.toJSON() }, { message: 'Settings saved.' });
});

/**
 * Public subset consumed by the marketing site and the register screen — no
 * authentication, and deliberately no operational fields.
 */
export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await settingService.getSettings();
  return sendSuccess(res, {
    appName: settings.appName,
    supportEmail: settings.supportEmail,
    allowRegistration: settings.allowRegistration,
    maintenanceMode: settings.maintenanceMode,
  });
});
