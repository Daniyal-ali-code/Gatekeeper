import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { User } from '../models/User';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyAccessToken } from '../utils/jwt';

/** Read the session JWT only from the httpOnly authentication cookie. */
function extractToken(req: Request): string | null {
  const cookieToken = (req.cookies as Record<string, string | undefined> | undefined)?.[env.JWT_COOKIE_NAME];
  return cookieToken || null;
}

/**
 * Verifies the caller's JWT and loads the *live* user record.
 *
 * Re-reading the user on every request is deliberate: it means a deactivated
 * account, a deleted account, or a role change takes effect immediately rather
 * than when the token happens to expire.
 */
export const authenticate = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Authentication required. Please sign in.');

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    const message =
      error instanceof Error && error.name === 'TokenExpiredError'
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid authentication token. Please sign in again.';
    throw ApiError.unauthorized(message);
  }

  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user) throw ApiError.unauthorized('This account no longer exists.');
  if (user.status === 'INACTIVE') {
    throw ApiError.forbidden('Your account has been deactivated. Contact an administrator.');
  }

  // A version mismatch revokes every session issued before a password reset,
  // password change or administrator-issued password replacement.
  if (payload.ver !== (user.tokenVersion ?? 0)) {
    throw ApiError.unauthorized('Your session has been revoked. Please sign in again.');
  }

  req.user = {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
    role: user.role,
  };

  next();
});

/**
 * Attaches `req.user` when a valid token is present but never rejects.
 * Used by endpoints that behave differently for signed-in visitors.
 */
export const optionalAuthenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const token = extractToken(req);
    if (!token) return next();

    try {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub).select('+tokenVersion');
      if (user && user.status === 'ACTIVE' && payload.ver === (user.tokenVersion ?? 0)) {
        req.user = {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    } catch {
      // A bad optional token is simply ignored.
    }

    return next();
  },
);
