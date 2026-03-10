import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IActivityRepository } from '../../modules/activities/activity.repository';
import { Activity } from '../../modules/activities/activity.model';
import { SP_LISTS } from '../../config/sharepoint.config';

export class SPActivityRepository extends BaseSharePointRepository<Activity> implements IActivityRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Activities); }

    async findByOpportunityId(opportunityId: string, tenantId: string): Promise<Activity[]> {
        return this.findByField('opportunityId', opportunityId, tenantId);
    }

    async findByAccountId(accountId: string, tenantId: string): Promise<Activity[]> {
        return this.findByField('accountId', accountId, tenantId);
    }

    async findByOwnerId(ownerId: string, tenantId: string): Promise<Activity[]> {
        return this.findByField('ownerId', ownerId, tenantId);
    }
}
