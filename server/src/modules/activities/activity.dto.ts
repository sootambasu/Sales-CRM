import { z } from 'zod';
import { ACTIVITY_TYPES, ACTIVITY_STATUSES } from '../../shared/types/common';

export const createActivitySchema = z.object({
    type: z.enum(ACTIVITY_TYPES),
    subject: z.string().min(1).max(255),
    description: z.string().max(5000).optional().default(''),
    dueDate: z.string().datetime().nullable().optional().default(null),
    status: z.enum(ACTIVITY_STATUSES).default('Planned'),
    opportunityId: z.string().uuid().nullable().optional().default(null),
    accountId: z.string().uuid().nullable().optional().default(null),
    contactId: z.string().uuid().nullable().optional().default(null),
    ownerId: z.string().uuid(),

    // ── Pipeline: Activity → Lead creation ──
    createLead: z.boolean().optional().default(false),
    leadFirstName: z.string().max(255).optional(),
    leadLastName: z.string().max(255).optional(),
    leadCompany: z.string().max(255).optional(),
});

export const updateActivitySchema = createActivitySchema.partial();

export type CreateActivityDto = z.infer<typeof createActivitySchema>;
export type UpdateActivityDto = z.infer<typeof updateActivitySchema>;
