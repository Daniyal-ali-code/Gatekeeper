import { Router } from 'express';
import * as activityController from '../../controllers/activity.controller';
import { authenticate } from '../../middleware/authenticate';
import { adminOrViewer } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { listActivityQuerySchema } from '../../validators/activity.validator';
import { objectIdParamSchema, paginationQuerySchema } from '../../validators/common.validator';

const router = Router();

router.use(authenticate);

// Own history — any authenticated role.
router.get(
  '/me',
  validate({ query: paginationQuerySchema }),
  activityController.listMyActivity,
);

// System-wide audit feed — Admin and Viewer (read-only; there is no write API).
router.get(
  '/',
  adminOrViewer,
  validate({ query: listActivityQuerySchema }),
  activityController.listActivity,
);

router.get(
  '/user/:id',
  validate({ params: objectIdParamSchema, query: paginationQuerySchema }),
  activityController.listUserActivity,
);

export default router;
