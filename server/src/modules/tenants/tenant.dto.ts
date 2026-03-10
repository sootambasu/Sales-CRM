import { z } from 'zod';
import { SUBSCRIPTION_TIERS } from '../../shared/types/common';

export const createTenantSchema = z.object({
    name: z.string().min(1).max(255),
    slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
    subscriptionTier: z.enum(SUBSCRIPTION_TIERS).default('Free'),
    settings: z.record(z.unknown()).optional().default({}),
});

export const updateTenantSchema = createTenantSchema.partial();

export type CreateTenantDto = z.infer<typeof createTenantSchema>;
export type UpdateTenantDto = z.infer<typeof updateTenantSchema>;
