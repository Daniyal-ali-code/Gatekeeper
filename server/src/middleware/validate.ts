import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ZodError, type AnyZodObject, type ZodTypeAny } from 'zod';
import { ApiError, type FieldIssue } from '../utils/ApiError';

export interface RequestSchemas {
  body?: ZodTypeAny;
  query?: AnyZodObject;
  params?: AnyZodObject;
}

function toFieldIssues(error: ZodError, section: string): FieldIssue[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : section,
    message: issue.message,
  }));
}

/**
 * Parses and *replaces* the request sections with their validated output, so
 * controllers receive coerced, trimmed, defaulted data and nothing else.
 */
export function validate(schemas: RequestSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const issues: FieldIssue[] = [];

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (result.success) req.params = result.data as Request['params'];
      else issues.push(...toFieldIssues(result.error, 'params'));
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      // Express 4 lets us reassign req.query; keep the validated shape.
      if (result.success) req.query = result.data as Request['query'];
      else issues.push(...toFieldIssues(result.error, 'query'));
    }

    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (result.success) req.body = result.data;
      else issues.push(...toFieldIssues(result.error, 'body'));
    }

    if (issues.length > 0) {
      return next(ApiError.validation('The submitted data is invalid.', issues));
    }

    return next();
  };
}
