import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { ILeadRepository } from '../../modules/leads/lead.repository';
import { Lead } from '../../modules/leads/lead.model';
import { SP_LISTS } from '../../config/sharepoint.config';

export class SPLeadRepository extends BaseSharePointRepository<Lead> implements ILeadRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Leads); }

    async findByOwnerId(ownerId: string, tenantId: string): Promise<Lead[]> {
        return this.findByField('ownerId', ownerId, tenantId);
    }

    async findByStatus(status: string, tenantId: string): Promise<Lead[]> {
        return this.findByField('status', status, tenantId);
    }
}
