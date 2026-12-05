import mongoose from 'mongoose';
import { env } from './env';
import { logger } from './logger';

export async function connectDatabase(): Promise<typeof mongoose> {
  const uri = env.MONGODB_URI;

  mongoose.set('strictQuery', true);
  // Surface slow/unknown queries during development instead of hanging forever.
  mongoose.set('bufferTimeoutMS', 10_000);

  mongoose.connection.on('connected', () => {
    logger.info(`MongoDB connected → ${redact(uri)}`);
  });
  mongoose.connection.on('error', (error: Error) => {
    logger.error('MongoDB connection error', error.message);
  });
  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10_000,
    autoIndex: !env.isProduction, // In production, build indexes out-of-band.
  });

  return mongoose;
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.connection.close();
}

/** Strip credentials before a URI ever reaches a log line. */
function redact(uri: string): string {
  return uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@');
}
