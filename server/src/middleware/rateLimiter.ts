import rateLimit, { type Options } from 'express-rate-limit';
import { env } from '../config/env';

const sharedOptions: Partial<Options> = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  // Rate-limit rejections travel the same envelope as every other API error.
  handler: (_req, res, _next, options) => {
    res.status(options.statusCode).json({
      success: false,
      message: 'Too many requests. Please slow down and try again shortly.',
      code: 'TOO_MANY_REQUESTS',
    });
  },
};

/** Broad limiter applied to the whole API surface. */
export const apiLimiter = rateLimit({
  ...sharedOptions,
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  max: env.RATE_LIMIT_MAX,
});

/** Tighter limiter for credential endpoints — slows brute-force attempts. */
export const authLimiter = rateLimit({
  ...sharedOptions,
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  max: env.AUTH_RATE_LIMIT_MAX,
  // Successful sign-ins shouldn't count against a legitimate user's budget.
  skipSuccessfulRequests: true,
});
