import type { Request, Response } from 'express';
import { env } from '../config/env';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { sendCreated, sendSuccess } from '../utils/apiResponse';
import { clearAuthCookie, setAuthCookie } from '../utils/jwt';
import * as authService from '../services/auth.service';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { user, token } = await authService.register(req.body, req);
  setAuthCookie(res, token);
  return sendCreated(res, { user: user.toJSON(), token }, 'Your account has been created.');
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, token } = await authService.login(req.body, req);
  setAuthCookie(res, token);
  return sendSuccess(res, { user: user.toJSON(), token }, { message: `Welcome back, ${user.name}.` });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user) await authService.logout(req.user.id, req.user.name, req);
  clearAuthCookie(res);
  return sendSuccess(res, null, { message: 'You have been signed out.' });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await authService.getCurrentUser(req.user.id);
  return sendSuccess(res, { user: user.toJSON() });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await authService.updateProfile(req.user.id, req.body, req);
  return sendSuccess(res, { user: user.toJSON() }, { message: 'Your profile has been updated.' });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  await authService.changePassword(req.user.id, req.body, req);
  // Existing tokens are invalidated by the passwordChangedAt check — force a
  // fresh sign-in rather than leaving the browser holding a dead cookie.
  clearAuthCookie(res);
  return sendSuccess(res, null, {
    message: 'Your password has been changed. Please sign in again.',
  });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.forgotPassword(req.body.email, req);

  const payload: { devResetToken?: string } = {};
  // Outside production the token is returned so the reset flow can be walked
  // end to end without an email provider configured.
  if (!env.isProduction && result.devResetToken) payload.devResetToken = result.devResetToken;

  return sendSuccess(res, payload, {
    message: 'If an account exists for that email, a password reset link has been sent.',
  });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  await authService.resetPassword(req.body, req);
  return sendSuccess(res, null, {
    message: 'Your password has been reset. You can now sign in.',
  });
});
