import { Order } from './order.model';
import { IOrderRepository } from './order.repository';
import { IAuditLogRepository } from '../audit-log/audit-log.repository';
import { CreateOrderDto, UpdateOrderDto } from './order.dto';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { NotFoundError } from '../../shared/errors';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';

export class OrderService {
    constructor(
        private readonly orderRepo: IOrderRepository,
        private readonly auditLogRepo: IAuditLogRepository
    ) { }

    async create(dto: CreateOrderDto, tenantId: string, userId: string): Promise<Order> {
        const timestamp = now();
        const orderNumber = await this.orderRepo.getNextOrderNumber(tenantId);

        const order = await this.orderRepo.create({
            ...dto,
            id: generateId(),
            tenantId,
            orderNumber,
            createdBy: userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false,
        });

        await this.auditLogRepo.create({
            tenantId, entityType: 'Order', entityId: order.id,
            action: 'Create', changes: { created: { before: null, after: { ...dto, orderNumber } } },
            performedBy: userId, performedAt: timestamp, ipAddress: '', createdBy: userId,
        });

        return order;
    }

    async update(id: string, tenantId: string, dto: UpdateOrderDto, userId: string): Promise<Order> {
        const current = await this.orderRepo.findById(id, tenantId);
        if (!current) throw new NotFoundError('Order', id);

        const updated = await this.orderRepo.update(id, tenantId, { ...dto, updatedAt: now() });
        await this.auditLogRepo.create({
            tenantId, entityType: 'Order', entityId: id,
            action: 'Update', changes: { updated: { before: current, after: dto } },
            performedBy: userId, performedAt: now(), ipAddress: '', createdBy: userId,
        });
        return updated;
    }

    async findById(id: string, tenantId: string): Promise<Order> {
        const order = await this.orderRepo.findById(id, tenantId);
        if (!order) throw new NotFoundError('Order', id);
        return order;
    }

    async findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<Order>> {
        return this.orderRepo.findAll(tenantId, query);
    }

    async findByOpportunityId(opportunityId: string, tenantId: string): Promise<Order[]> {
        return this.orderRepo.findByOpportunityId(opportunityId, tenantId);
    }

    async findByAccountId(accountId: string, tenantId: string): Promise<Order[]> {
        return this.orderRepo.findByAccountId(accountId, tenantId);
    }

    async softDelete(id: string, tenantId: string, userId: string): Promise<void> {
        const order = await this.orderRepo.findById(id, tenantId);
        if (!order) throw new NotFoundError('Order', id);
        await this.orderRepo.softDelete(id, tenantId);
        await this.auditLogRepo.create({
            tenantId, entityType: 'Order', entityId: id,
            action: 'Delete', changes: { deleted: { before: order, after: null } },
            performedBy: userId, performedAt: now(), ipAddress: '', createdBy: userId,
        });
    }
}
