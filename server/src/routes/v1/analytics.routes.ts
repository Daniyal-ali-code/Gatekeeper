import { Router } from 'express';
import * as analyticsController from '../../controllers/analytics.controller';
import { authenticate } from '../../middleware/authenticate';
import { adminOrViewer } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { analyticsQuerySchema } from '../../validators/activity.validator';

const router = Router();

router.use(authenticate);

// Org-wide analytics — Admin and Viewer.
router.get(
  '/overview',
  adminOrViewer,
  validate({ query: analyticsQuerySchema }),
  analyticsController.getOverview,
);

// Personal dashboard — any authenticated role, scoped to the caller.
router.get('/me', analyticsController.getMyDashboard);

export default router;
