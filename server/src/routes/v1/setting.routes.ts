import { Router } from 'express';
import * as settingController from '../../controllers/setting.controller';
import { authenticate } from '../../middleware/authenticate';
import { adminOnly, adminOrViewer } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { updateSettingsSchema } from '../../validators/setting.validator';

const router = Router();

// Unauthenticated: powers the public site + register screen.
router.get('/public', settingController.getPublicSettings);

router.use(authenticate);

// Viewers may read settings but the PATCH below is admin-gated.
router.get('/', adminOrViewer, settingController.getSettings);
router.patch('/', adminOnly, validate({ body: updateSettingsSchema }), settingController.updateSettings);

export default router;
