import { z } from 'zod';
import { ORDER_STATUSES } from '../../shared/types/common';

export const createOrderSchema = z.object({
    opportunityId: z.string().uuid(),
    accountId: z.string().uuid(),
    status: z.enum(ORDER_STATUSES).default('Draft'),
    totalAmount: z.number().min(0),
    orderDate: z.string().datetime(),
});

export const updateOrderSchema = createOrderSchema.partial();

export type CreateOrderDto = z.infer<typeof createOrderSchema>;
export type UpdateOrderDto = z.infer<typeof updateOrderSchema>;
