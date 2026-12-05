import { z } from 'zod';

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid 24-character identifier');

export const objectIdParamSchema = z.object({ id: objectIdSchema });

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/\d/, 'Password must contain a number');

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .email('Please enter a valid email address')
  .max(160, 'Email is too long');

export const nameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(80, 'Name must be at most 80 characters');

export const roleSchema = z.enum(['ADMIN', 'USER', 'VIEWER'], {
  errorMap: () => ({ message: 'Role must be ADMIN, USER or VIEWER' }),
});

export const statusSchema = z.enum(['ACTIVE', 'INACTIVE'], {
  errorMap: () => ({ message: 'Status must be ACTIVE or INACTIVE' }),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});
