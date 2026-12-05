import { z } from 'zod';
import { ACTIVITY_ACTIONS, ACTIVITY_RESOURCES } from '../models/ActivityLog';
import { objectIdSchema, paginationQuerySchema } from './common.validator';

export const listActivityQuerySchema = paginationQuerySchema.extend({
  action: z.enum(ACTIVITY_ACTIONS).or(z.literal('ALL')).optional(),
  resource: z.enum(ACTIVITY_RESOURCES).or(z.literal('ALL')).optional(),
  userId: objectIdSchema.optional(),
  search: z.string().trim().max(120).optional(),
});

export const analyticsQuerySchema = z.object({
  days: z.coerce.number().int().min(7).max(365).default(30),
});

export type ListActivityQuery = z.infer<typeof listActivityQuerySchema>;
