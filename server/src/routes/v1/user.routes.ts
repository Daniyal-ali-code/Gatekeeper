import { Router } from 'express';
import * as userController from '../../controllers/user.controller';
import { authenticate } from '../../middleware/authenticate';
import { adminOnly, adminOrSelf, adminOrViewer } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { objectIdParamSchema } from '../../validators/common.validator';
import {
  createUserSchema,
  listUsersQuerySchema,
  updateUserRoleSchema,
  updateUserSchema,
  updateUserStatusSchema,
} from '../../validators/user.validator';

const router = Router();

// Everything below requires a valid session.
router.use(authenticate);

// --- Reads: Admin + Viewer -------------------------------------------------
router.get('/', adminOrViewer, validate({ query: listUsersQuerySchema }), userController.listUsers);

// --- Writes: Admin only ----------------------------------------------------
router.post('/', adminOnly, validate({ body: createUserSchema }), userController.createUser);

// A USER may read their own record; Admin/Viewer may read any. `adminOrSelf`
// runs after the role gate so a Viewer's read is also permitted.
router.get(
  '/:id',
  validate({ params: objectIdParamSchema }),
  (req, res, next) =>
    req.user?.role === 'VIEWER' ? next() : adminOrSelf('id')(req, res, next),
  userController.getUser,
);

router.patch(
  '/:id',
  adminOnly,
  validate({ params: objectIdParamSchema, body: updateUserSchema }),
  userController.updateUser,
);

router.delete(
  '/:id',
  adminOnly,
  validate({ params: objectIdParamSchema }),
  userController.deleteUser,
);

router.patch(
  '/:id/status',
  adminOnly,
  validate({ params: objectIdParamSchema, body: updateUserStatusSchema }),
  userController.updateUserStatus,
);

router.patch(
  '/:id/role',
  adminOnly,
  validate({ params: objectIdParamSchema, body: updateUserRoleSchema }),
  userController.updateUserRole,
);

export default router;
