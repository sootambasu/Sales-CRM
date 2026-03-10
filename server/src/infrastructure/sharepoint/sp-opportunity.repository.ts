import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IOpportunityRepository } from '../../modules/opportunities/opportunity.repository';
import { Opportunity } from '../../modules/opportunities/opportunity.model';
import { OpportunityStage } from '../../shared/types/common';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';
import { daysAgo, now } from '../../shared/utils/date.utils';

export class SPOpportunityRepository
    extends BaseSharePointRepository<Opportunity>
    implements IOpportunityRepository {
    constructor(client: ISharePointClient) {
        super(client, SP_LISTS.Opportunities);
    }

    async findByAccountId(accountId: string, tenantId: string): Promise<Opportunity[]> {
        return this.findByField('accountId', accountId, tenantId);
    }

    async findByOwnerId(ownerId: string, tenantId: string): Promise<Opportunity[]> {
        return this.findByField('ownerId', ownerId, tenantId);
    }

    async findByStage(stage: OpportunityStage, tenantId: string): Promise<Opportunity[]> {
        return this.findByField('stage', stage, tenantId);
    }

    async findStagnant(tenantId: string, thresholdDays: number): Promise<Opportunity[]> {
        const filter = `${tenantFilter(tenantId)} and ${toSPField('isStagnant')} eq true`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(item => fromSharePointItem<Opportunity>(item));
    }

    async findOverdue(tenantId: string): Promise<Opportunity[]> {
        const filter = `${tenantFilter(tenantId)} and ${toSPField('isOverdue')} eq true`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(item => fromSharePointItem<Opportunity>(item));
    }

    async findOpen(tenantId: string): Promise<Opportunity[]> {
        const filter = `${tenantFilter(tenantId)} and ${toSPField('stage')} ne 'ClosedWon' and ${toSPField('stage')} ne 'ClosedLost'`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(item => fromSharePointItem<Opportunity>(item));
    }
}
