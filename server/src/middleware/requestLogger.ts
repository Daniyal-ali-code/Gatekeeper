import morgan from 'morgan';
import type { RequestHandler } from 'express';
import { env } from '../config/env';
import { logger } from '../config/logger';

const stream = {
  write: (message: string) => logger.info(message.trim()),
};

/** Concise coloured logs in development, combined-format logs in production. */
export const requestLogger: RequestHandler = morgan(env.isProduction ? 'combined' : 'dev', {
  stream,
  // Health checks would otherwise dominate the log.
  skip: (req) => req.originalUrl === '/health',
});
