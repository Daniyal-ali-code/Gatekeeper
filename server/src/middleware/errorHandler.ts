import type { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { ApiError, type FieldIssue } from '../utils/ApiError';

interface ErrorBody {
  success: false;
  message: string;
  code: string;
  errors?: FieldIssue[];
  stack?: string;
}

interface MongoDuplicateKeyError extends Error {
  code: number;
  keyValue?: Record<string, unknown>;
}

function isDuplicateKeyError(error: unknown): error is MongoDuplicateKeyError {
  return typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000;
}

/** Map any thrown value onto a safe, client-facing ApiError. */
function normalise(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (error instanceof ZodError) {
    return ApiError.validation('The submitted data is invalid.',
      error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    );
  }

  if (error instanceof MongooseError.ValidationError) {
    const details = Object.values(error.errors).map((fieldError) => ({
      field: fieldError.path,
      message: fieldError.message,
    }));
    return ApiError.validation('The submitted data is invalid.', details);
  }

  if (error instanceof MongooseError.CastError) {
    return ApiError.badRequest(`Invalid value for "${error.path}".`);
  }

  if (isDuplicateKeyError(error)) {
    const field = Object.keys(error.keyValue ?? {})[0] ?? 'field';
    return new ApiError(409, `A record with that ${field} already exists.`, 'CONFLICT', [
      { field, message: `This ${field} is already taken.` },
    ]);
  }

  if (error instanceof Error && error.name === 'JsonWebTokenError') {
    return ApiError.unauthorized('Invalid authentication token. Please sign in again.');
  }
  if (error instanceof Error && error.name === 'TokenExpiredError') {
    return ApiError.unauthorized('Your session has expired. Please sign in again.');
  }

  // Anything reaching here is an unexpected bug: log it in full, but never let
  // the raw message (which can leak internals) reach the client.
  return ApiError.internal('Something went wrong on our end. Please try again.');
}

// The 4-argument signature is what marks this as Express' error handler.
export function errorHandler(error: unknown, req: Request, res: Response, _next: NextFunction): void {
  const apiError = normalise(error);

  const logMeta = {
    method: req.method,
    path: req.originalUrl,
    status: apiError.statusCode,
    userId: req.user?.id,
  };

  if (apiError.statusCode >= 500) {
    logger.error(
      `Unhandled error: ${error instanceof Error ? error.message : String(error)}`,
      { ...logMeta, stack: error instanceof Error ? error.stack : undefined },
    );
  } else {
    logger.warn(`${apiError.code}: ${apiError.message}`, logMeta);
  }

  const body: ErrorBody = {
    success: false,
    message: apiError.message,
    code: apiError.code,
  };
  if (apiError.details?.length) body.errors = apiError.details;
  // Stack traces are a development affordance only.
  if (!env.isProduction && error instanceof Error) body.stack = error.stack;

  res.status(apiError.statusCode).json(body);
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} does not exist.`));
}
