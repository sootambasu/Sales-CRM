// ─── SharePoint Approval Engine Repositories ─────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { ApprovalProcess, ApprovalInstance } from '../../platform/approval-engine/models/approval.models';
import { IApprovalProcessRepository, IApprovalInstanceRepository } from '../../platform/approval-engine/approval-engine.repository';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPApprovalProcessRepository
    extends BaseSharePointRepository<ApprovalProcess>
    implements IApprovalProcessRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.ApprovalProcesses); }

    async findByObject(objectApiName: string, tenantId: string): Promise<ApprovalProcess[]> {
        return this.findByField('objectApiName', objectApiName, tenantId);
    }

    async findActiveByObject(objectApiName: string, tenantId: string): Promise<ApprovalProcess[]> {
        const filter = `${toSPField('objectApiName')} eq '${objectApiName}' and ${toSPField('isActive')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ApprovalProcess>(i));
    }
}

export class SPApprovalInstanceRepository
    extends BaseSharePointRepository<ApprovalInstance>
    implements IApprovalInstanceRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.ApprovalInstances); }

    async findByEntity(entityId: string, tenantId: string): Promise<ApprovalInstance[]> {
        return this.findByField('entityId', entityId, tenantId);
    }

    async findPendingByApprover(approverId: string, tenantId: string): Promise<ApprovalInstance[]> {
        const filter = `${toSPField('overallStatus')} eq 'Pending' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ApprovalInstance>(i));
    }

    async findByStatus(status: string, tenantId: string): Promise<ApprovalInstance[]> {
        const filter = `${toSPField('overallStatus')} eq '${status}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ApprovalInstance>(i));
    }
}
