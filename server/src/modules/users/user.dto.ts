import { z } from 'zod';
import { USER_ROLES } from '../../shared/types/common';

export const createUserSchema = z.object({
    email: z.string().email(),
    displayName: z.string().min(1).max(255),
    role: z.enum(USER_ROLES).default('Rep'),
    azureAdId: z.string().min(1),
});

export const updateUserSchema = createUserSchema.partial();

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
