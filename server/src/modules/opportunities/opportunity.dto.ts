import { z } from 'zod';
import { OPPORTUNITY_STAGES, FORECAST_CATEGORIES } from '../../shared/types/common';

export const createOpportunitySchema = z.object({
    name: z.string().min(1).max(255),
    accountId: z.string().uuid(),
    contactId: z.string().uuid().nullable().optional().default(null),
    ownerId: z.string().uuid(),
    stage: z.enum(OPPORTUNITY_STAGES).default('Prospecting'),
    amount: z.number().min(0),
    expectedCloseDate: z.string().datetime(),
    source: z.string().max(100).optional().default(''),
    notes: z.string().max(5000).optional().default(''),
});

export const updateOpportunitySchema = z.object({
    name: z.string().min(1).max(255).optional(),
    contactId: z.string().uuid().nullable().optional(),
    ownerId: z.string().uuid().optional(),
    stage: z.enum(OPPORTUNITY_STAGES).optional(),
    amount: z.number().min(0).optional(),
    probability: z.number().min(0).max(100).optional(),
    expectedCloseDate: z.string().datetime().optional(),
    forecastCategory: z.enum(FORECAST_CATEGORIES).optional(),
    source: z.string().max(100).optional(),
    lostReason: z.string().max(1000).nullable().optional(),
    notes: z.string().max(5000).optional(),
});

export type CreateOpportunityDto = z.infer<typeof createOpportunitySchema>;
export type UpdateOpportunityDto = z.infer<typeof updateOpportunitySchema>;
