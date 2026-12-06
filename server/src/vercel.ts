import mongoose from 'mongoose';
import type { RequestHandler } from 'express';
import { connectDatabase } from './config/database';
import { createApp } from './app';

let connectionPromise: Promise<typeof mongoose> | undefined;

const connectBeforeRequest: RequestHandler = (_req, _res, next) => {
  if (mongoose.connection.readyState === 1) {
    next();
    return;
  }

  connectionPromise ??= connectDatabase().catch((error: unknown) => {
    connectionPromise = undefined;
    throw error;
  });

  void connectionPromise.then(() => next()).catch(next);
};

const app = createApp([connectBeforeRequest]);

export default app;
