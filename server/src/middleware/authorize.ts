import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { UserRole } from '../models/User';
import { ApiError } from '../utils/ApiError';

/**
 * Role gate. MUST be mounted after `authenticate`.
 *
 * This is the authoritative access check — the frontend route guards are a UX
 * convenience only, and every sensitive route re-verifies the role here.
 */
export function authorize(...allowedRoles: UserRole[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required. Please sign in.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Access denied. This action requires one of the following roles: ${allowedRoles.join(', ')}.`,
        ),
      );
    }

    return next();
  };
}

/** Convenience gates that read clearly at the route definition. */
export const adminOnly = authorize('ADMIN');
export const adminOrViewer = authorize('ADMIN', 'VIEWER');
export const anyRole = authorize('ADMIN', 'USER', 'VIEWER');

/**
 * Allows admins through, and otherwise only lets a caller act on their own
 * record. Backs "a USER may read/update only their own profile".
 */
export function adminOrSelf(paramName = 'id'): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required. Please sign in.'));
    }
    if (req.user.role === 'ADMIN') return next();
    if (req.params[paramName] === req.user.id) return next();

    return next(ApiError.forbidden('You can only access your own account.'));
  };
}

/**
 * Explicitly blocks read-only roles from mutating endpoints. Mounted alongside
 * `authorize` so the rejection message is precise rather than generic.
 */
export const denyViewerMutation: RequestHandler = (req, _res, next) => {
  if (req.user?.role === 'VIEWER') {
    return next(ApiError.forbidden('Viewer accounts have read-only access and cannot modify data.'));
  }
  return next();
};
