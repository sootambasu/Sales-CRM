import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IOrderRepository } from '../../modules/orders/order.repository';
import { Order } from '../../modules/orders/order.model';
import { SP_LISTS } from '../../config/sharepoint.config';

export class SPOrderRepository extends BaseSharePointRepository<Order> implements IOrderRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Orders); }

    async findByOpportunityId(opportunityId: string, tenantId: string): Promise<Order[]> {
        return this.findByField('opportunityId', opportunityId, tenantId);
    }

    async findByAccountId(accountId: string, tenantId: string): Promise<Order[]> {
        return this.findByField('accountId', accountId, tenantId);
    }

    async getNextOrderNumber(tenantId: string): Promise<string> {
        const count = await this.count(tenantId);
        return `ORD-${String(count + 1).padStart(6, '0')}`;
    }
}
