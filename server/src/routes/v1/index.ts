import { Router } from 'express';
import mongoose from 'mongoose';
import activityRoutes from './activity.routes';
import analyticsRoutes from './analytics.routes';
import authRoutes from './auth.routes';
import settingRoutes from './setting.routes';
import userRoutes from './user.routes';

const router = Router();

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    data: {
      status: dbReady ? 'ok' : 'degraded',
      database: dbReady ? 'connected' : 'disconnected',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/activity', activityRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/settings', settingRoutes);

export default router;
