import type { Server } from 'http';
import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { env } from './config/env';
import { logger } from './config/logger';

let server: Server | undefined;

async function bootstrap(): Promise<void> {
  // Connect before listening so the first request never races the DB.
  await connectDatabase();

  const app = createApp();

  server = app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}${env.API_PREFIX} [${env.NODE_ENV}]`);
    logger.info(`Allowed client origins: ${env.corsOrigins.join(', ')}`);
  });
}

async function shutdown(signal: string, exitCode = 0): Promise<void> {
  logger.warn(`${signal} received — shutting down gracefully.`);

  const forceExit = setTimeout(() => {
    logger.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  try {
    if (server) await new Promise<void>((resolve) => server?.close(() => resolve()));
    await disconnectDatabase();
    logger.info('Shutdown complete.');
    process.exit(exitCode);
  } catch (error) {
    logger.error('Error during shutdown', error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled promise rejection', reason instanceof Error ? reason.stack : String(reason));
  void shutdown('unhandledRejection', 1);
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught exception', error.stack ?? error.message);
  void shutdown('uncaughtException', 1);
});

bootstrap().catch((error: unknown) => {
  logger.error(
    'Failed to start server',
    error instanceof Error ? (error.stack ?? error.message) : String(error),
  );
  process.exit(1);
});
