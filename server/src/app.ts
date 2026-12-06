import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors, { type CorsOptions } from 'cors';
import express, { type Application, type RequestHandler } from 'express';
import mongoose from 'mongoose';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';
import { requestLogger } from './middleware/requestLogger';
import v1Routes from './routes/v1';

export function createApp(beforeRoutes: RequestHandler[] = []): Application {
  const app = express();

  // Required for correct client IPs (activity logs) and rate limiting behind
  // a reverse proxy / load balancer.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // --- Security headers ----------------------------------------------------
  app.use(
    helmet({
      // The API serves JSON only; CSP is enforced by the static host that
      // serves the SPA. crossOriginResourcePolicy is relaxed so the separate
      // client origin can read responses in development.
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Reject cross-origin state-changing requests before body parsing. This
  // prevents simple HTML form submissions from bypassing the CORS preflight
  // protection used by the JSON client. Non-browser clients may omit Origin.
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (!safeMethods.has(req.method) && origin && !env.corsOrigins.includes(origin)) {
      return res.status(403).json({
        success: false,
        message: 'Request origin is not allowed.',
        code: 'FORBIDDEN',
      });
    }
    return next();
  });

  // --- CORS ----------------------------------------------------------------
  const corsOptions: CorsOptions = {
    origin(origin, callback) {
      // Same-origin / server-to-server calls send no Origin header.
      if (!origin) return callback(null, true);
      if (env.corsOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`Origin ${origin} is not allowed by CORS policy`));
    },
    credentials: true, // Required for the httpOnly auth cookie.
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  };
  app.use(cors(corsOptions));

  // --- Body parsing --------------------------------------------------------
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(cookieParser());

  // Strip `$`/`.` operators from user input — blocks MongoDB operator injection.
  app.use(mongoSanitize({ replaceWith: '_' }));

  app.use(compression());
  app.use(requestLogger);

  // Optional middleware that must run before health checks and API routes.
  if (beforeRoutes.length > 0) app.use(...beforeRoutes);

  // --- Liveness probe (outside the versioned API, unthrottled) -------------
  app.get('/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString(),
      },
    });
  });

  // --- API v1 --------------------------------------------------------------
  app.use(env.API_PREFIX, apiLimiter, v1Routes);

  // --- 404 + centralized error handling (must be last) ---------------------
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

// Vercel detects src/app.ts as the Express entry point, so export the
// serverless Express application as the module's default export.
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

const vercelApp = createApp([connectBeforeRequest]);

export default vercelApp;
