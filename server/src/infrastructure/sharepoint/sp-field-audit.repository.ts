// ─── SharePoint Field Audit Repository ────────────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IFieldAuditRepository } from '../../platform/field-audit/field-audit.repository';
import { FieldChangeLog } from '../../platform/field-audit/models/field-change-log.model';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem, toSharePointItem } from './sharepoint.mapper';
import logger from '../../shared/utils/logger';

export class SPFieldAuditRepository
    extends BaseSharePointRepository<FieldChangeLog>
    implements IFieldAuditRepository {
    constructor(client: ISharePointClient) {
        super(client, SP_LISTS.FieldChangeLog);
    }

    async findByEntity(entityType: string, entityId: string, tenantId: string): Promise<FieldChangeLog[]> {
        const filter = `${toSPField('entityType')} eq '${entityType}' and ${toSPField('entityId')} eq '${entityId}' and ${tenantFilter(tenantId)}`;
        const orderBy = `${toSPField('changedAt')} desc`;
        const items = await this.client.getListItems(this.listName, filter, undefined, undefined, orderBy);
        return items.map(i => fromSharePointItem<FieldChangeLog>(i));
    }

    async findByField(entityType: string, fieldName: string, tenantId: string): Promise<FieldChangeLog[]> {
        const filter = `${toSPField('entityType')} eq '${entityType}' and ${toSPField('fieldName')} eq '${fieldName}' and ${tenantFilter(tenantId)}`;
        const orderBy = `${toSPField('changedAt')} desc`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 200, orderBy);
        return items.map(i => fromSharePointItem<FieldChangeLog>(i));
    }

    async findByTransaction(transactionId: string, tenantId: string): Promise<FieldChangeLog[]> {
        return this.findByField2('transactionId', transactionId, tenantId);
    }

    async findByUser(userId: string, tenantId: string, limit = 100): Promise<FieldChangeLog[]> {
        const filter = `${toSPField('changedBy')} eq '${userId}' and ${tenantFilter(tenantId)}`;
        const orderBy = `${toSPField('changedAt')} desc`;
        const items = await this.client.getListItems(this.listName, filter, undefined, limit, orderBy);
        return items.map(i => fromSharePointItem<FieldChangeLog>(i));
    }

    async createBatch(logs: Partial<FieldChangeLog>[]): Promise<void> {
        // SharePoint doesn't support true batch inserts in this mock,
        // so we create items sequentially. In production with PnP,
        // we'd use sp.web.lists.getByTitle(...).items.add() in a batch.
        for (const log of logs) {
            try {
                await this.create(log as Partial<FieldChangeLog> & { tenantId: string });
            } catch (err) {
                logger.error('[FieldAudit] Failed to create audit log entry', {
                    error: (err as Error).message,
                    fieldName: log.fieldName,
                    entityId: log.entityId,
                });
            }
        }
    }

    async purgeOlderThan(tenantId: string, days: number): Promise<number> {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        const cutoffStr = cutoff.toISOString();

        const filter = `${toSPField('changedAt')} lt '${cutoffStr}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        for (const item of items) {
            await this.client.deleteListItem(this.listName, item.Id as number);
        }
        return items.length;
    }

    // Internal helper that avoids name clash with base findByField
    private async findByField2(field: string, value: string, tenantId: string): Promise<FieldChangeLog[]> {
        const filter = `${toSPField(field)} eq '${value}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<FieldChangeLog>(i));
    }
}
