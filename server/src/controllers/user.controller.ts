import type { Request, Response } from 'express';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { sendCreated, sendSuccess } from '../utils/apiResponse';
import * as userService from '../services/user.service';
import type { ListUsersQuery } from '../validators/user.validator';

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { items, pagination } = await userService.listUsers(req.query as unknown as ListUsersQuery);
  return sendSuccess(res, items, { pagination });
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.getUserById(req.params.id);
  return sendSuccess(res, { user: user.toJSON() });
});

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await userService.createUser(req.body, req.user, req);
  return sendCreated(res, { user: user.toJSON() }, `${user.name} has been added.`);
});

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await userService.updateUser(req.params.id, req.body, req.user, req);
  return sendSuccess(res, { user: user.toJSON() }, { message: `${user.name} has been updated.` });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  await userService.deleteUser(req.params.id, req.user, req);
  return sendSuccess(res, null, { message: 'The user has been deleted.' });
});

export const updateUserStatus = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await userService.updateUserStatus(req.params.id, req.body.status, req.user, req);
  const verb = user.status === 'ACTIVE' ? 'activated' : 'deactivated';
  return sendSuccess(res, { user: user.toJSON() }, { message: `${user.name} has been ${verb}.` });
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const user = await userService.updateUserRole(req.params.id, req.body.role, req.user, req);
  return sendSuccess(res, { user: user.toJSON() }, {
    message: `${user.name} is now a ${user.role.toLowerCase()}.`,
  });
});
