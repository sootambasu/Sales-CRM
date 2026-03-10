import { z } from 'zod';
import { LEAD_SOURCES, LEAD_STATUSES } from '../../shared/types/common';

export const createLeadSchema = z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    email: z.string().email(),
    company: z.string().min(1).max(255),
    phone: z.string().max(50).optional().default(''),
    source: z.enum(LEAD_SOURCES),
    status: z.enum(LEAD_STATUSES).default('New'),
    ownerId: z.string().uuid(),
});

export const updateLeadSchema = createLeadSchema.partial();

export type CreateLeadDto = z.infer<typeof createLeadSchema>;
export type UpdateLeadDto = z.infer<typeof updateLeadSchema>;
