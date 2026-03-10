import { BaseEntity, OrderStatus } from '../../shared/types/common';

export interface Order extends BaseEntity {
    opportunityId: string;
    accountId: string;
    orderNumber: string;
    status: OrderStatus;
    totalAmount: number;
    orderDate: string;
}
