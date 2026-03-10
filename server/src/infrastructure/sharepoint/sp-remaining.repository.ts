import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IRevenueScheduleRepository } from '../../modules/revenue/revenue-schedule.repository';
import { RevenueSchedule } from '../../modules/revenue/revenue-schedule.model';
import { IForecastSnapshotRepository } from '../../modules/snapshot/snapshot.repository';
import { ForecastSnapshot } from '../../modules/snapshot/snapshot.model';
import { IAuditLogRepository } from '../../modules/audit-log/audit-log.repository';
import { AuditLog } from '../../modules/audit-log/audit-log.model';
import { ITenantRepository } from '../../modules/tenants/tenant.repository';
import { Tenant } from '../../modules/tenants/tenant.model';
import { AuditAction } from '../../shared/types/common';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

// Revenue Schedule
export class SPRevenueScheduleRepository extends BaseSharePointRepository<RevenueSchedule> implements IRevenueScheduleRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.RevenueSchedule); }
    async findByOpportunityId(oId: string, tId: string): Promise<RevenueSchedule[]> { return this.findByField('opportunityId', oId, tId); }
    async findByOrderId(oId: string, tId: string): Promise<RevenueSchedule[]> { return this.findByField('orderId', oId, tId); }
}

// Forecast Snapshot
export class SPForecastSnapshotRepository extends BaseSharePointRepository<ForecastSnapshot> implements IForecastSnapshotRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.ForecastSnapshots); }

    async findByPeriod(period: string, tenantId: string): Promise<ForecastSnapshot[]> {
        return this.findByField('period', period, tenantId);
    }

    async findLatest(tenantId: string, limit = 12): Promise<ForecastSnapshot[]> {
        const filter = tenantFilter(tenantId);
        const orderBy = `${toSPField('snapshotDate')} desc`;
        const items = await this.client.getListItems(this.listName, filter, undefined, limit, orderBy);
        return items.map(i => fromSharePointItem<ForecastSnapshot>(i));
    }
}

// Audit Log
export class SPAuditLogRepository extends BaseSharePointRepository<AuditLog> implements IAuditLogRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.AuditLog); }

    async findByEntity(entityType: string, entityId: string, tenantId: string): Promise<AuditLog[]> {
        const filter = `${toSPField('entityType')} eq '${entityType}' and ${toSPField('entityId')} eq '${entityId}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<AuditLog>(i));
    }

    async findByAction(action: AuditAction, tenantId: string): Promise<AuditLog[]> {
        return this.findByField('action', action, tenantId);
    }

    async findByPerformer(userId: string, tenantId: string): Promise<AuditLog[]> {
        return this.findByField('performedBy', userId, tenantId);
    }
}

// Tenant
export class SPTenantRepository extends BaseSharePointRepository<Tenant> implements ITenantRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Tenants); }

    async findBySlug(slug: string): Promise<Tenant | null> {
        const filter = `${toSPField('slug')} eq '${slug}' and ${toSPField('isDeleted')} eq false`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 1);
        if (items.length === 0) return null;
        return fromSharePointItem<Tenant>(items[0]);
    }
}
