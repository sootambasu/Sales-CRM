import { IRepository } from '../../shared/types/repository';
import { Opportunity } from './opportunity.model';
import { OpportunityStage } from '../../shared/types/common';

export interface IOpportunityRepository extends IRepository<Opportunity> {
    findByAccountId(accountId: string, tenantId: string): Promise<Opportunity[]>;
    findByOwnerId(ownerId: string, tenantId: string): Promise<Opportunity[]>;
    findByStage(stage: OpportunityStage, tenantId: string): Promise<Opportunity[]>;
    findStagnant(tenantId: string, thresholdDays: number): Promise<Opportunity[]>;
    findOverdue(tenantId: string): Promise<Opportunity[]>;
    findOpen(tenantId: string): Promise<Opportunity[]>;
}
