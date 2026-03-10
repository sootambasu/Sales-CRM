import { z } from 'zod';

export const createContactSchema = z.object({
    firstName: z.string().min(1).max(100),
    lastName: z.string().min(1).max(100),
    email: z.string().email(),
    phone: z.string().max(50).optional().default(''),
    title: z.string().max(100).optional().default(''),
    accountId: z.string().uuid(),
    isPrimary: z.boolean().optional().default(false),
});

export const updateContactSchema = createContactSchema.partial();

export type CreateContactDto = z.infer<typeof createContactSchema>;
export type UpdateContactDto = z.infer<typeof updateContactSchema>;
