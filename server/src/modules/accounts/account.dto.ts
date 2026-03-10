import { z } from 'zod';
import { ACCOUNT_TYPES } from '../../shared/types/common';

export const createAccountSchema = z.object({
    name: z.string().min(1).max(255),
    industry: z.string().max(100).optional().default(''),
    website: z.string().url().optional().or(z.literal('')).default(''),
    phone: z.string().max(50).optional().default(''),
    address: z.string().max(500).optional().default(''),
    ownerId: z.string().uuid(),
    annualRevenue: z.number().min(0).optional().default(0),
    employeeCount: z.number().int().min(0).optional().default(0),
    type: z.enum(ACCOUNT_TYPES),
});

export const updateAccountSchema = createAccountSchema.partial();

export type CreateAccountDto = z.infer<typeof createAccountSchema>;
export type UpdateAccountDto = z.infer<typeof updateAccountSchema>;
