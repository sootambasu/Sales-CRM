// ─── SharePoint Bulk Operations Repository ────────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { BulkJob } from '../../platform/bulk-operations/models/bulk.models';
import { IBulkJobRepository } from '../../platform/bulk-operations/bulk-operations.repository';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPBulkJobRepository
    extends BaseSharePointRepository<BulkJob> implements IBulkJobRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.BulkJobs); }

    async findByStatus(status: string, tenantId: string): Promise<BulkJob[]> {
        const filter = `${toSPField('status')} eq '${status}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<BulkJob>(i));
    }

    async findRecent(tenantId: string, limit = 20): Promise<BulkJob[]> {
        const filter = tenantFilter(tenantId);
        const orderBy = `${toSPField('createdAt')} desc`;
        const items = await this.client.getListItems(this.listName, filter, undefined, limit, orderBy);
        return items.map(i => fromSharePointItem<BulkJob>(i));
    }
}
