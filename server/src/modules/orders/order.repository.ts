import { IRepository } from '../../shared/types/repository';
import { Order } from './order.model';

export interface IOrderRepository extends IRepository<Order> {
    findByOpportunityId(opportunityId: string, tenantId: string): Promise<Order[]>;
    findByAccountId(accountId: string, tenantId: string): Promise<Order[]>;
    getNextOrderNumber(tenantId: string): Promise<string>;
}
