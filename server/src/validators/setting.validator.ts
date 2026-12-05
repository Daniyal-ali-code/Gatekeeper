import { z } from 'zod';
import { emailSchema } from './common.validator';

export const updateSettingsSchema = z
  .object({
    appName: z.string().trim().min(2, 'App name must be at least 2 characters').max(60).optional(),
    supportEmail: emailSchema.optional(),
    allowRegistration: z.boolean().optional(),
    defaultRole: z.enum(['USER', 'VIEWER']).optional(),
    maintenanceMode: z.boolean().optional(),
    sessionTimeoutMinutes: z.coerce.number().int().min(5).max(1440).optional(),
    passwordMinLength: z.coerce.number().int().min(8).max(64).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one setting to update',
  });

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
