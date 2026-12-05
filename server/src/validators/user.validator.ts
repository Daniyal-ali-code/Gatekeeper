import { z } from 'zod';
import {
  emailSchema,
  nameSchema,
  paginationQuerySchema,
  passwordSchema,
  roleSchema,
  statusSchema,
} from './common.validator';

export const listUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(120).optional(),
  role: roleSchema.or(z.literal('ALL')).optional(),
  status: statusSchema.or(z.literal('ALL')).optional(),
  sortBy: z.enum(['name', 'email', 'role', 'status', 'createdAt', 'lastLogin']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const createUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  role: roleSchema.default('USER'),
  status: statusSchema.default('ACTIVE'),
  avatar: z.string().trim().url('Avatar must be a valid URL').or(z.literal('')).nullish(),
  location: z.string().trim().max(120, 'Location must be at most 120 characters').optional(),
});

export const updateUserSchema = z
  .object({
    name: nameSchema.optional(),
    email: emailSchema.optional(),
    role: roleSchema.optional(),
    status: statusSchema.optional(),
    avatar: z.string().trim().url('Avatar must be a valid URL').or(z.literal('')).nullish(),
    location: z.string().trim().max(120, 'Location must be at most 120 characters').optional(),
    password: passwordSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });

export const updateUserStatusSchema = z.object({
  status: statusSchema,
});

export const updateUserRoleSchema = z.object({
  role: roleSchema,
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
