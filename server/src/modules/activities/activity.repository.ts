import { IRepository } from '../../shared/types/repository';
import { Activity } from './activity.model';

export interface IActivityRepository extends IRepository<Activity> {
    findByOpportunityId(opportunityId: string, tenantId: string): Promise<Activity[]>;
    findByAccountId(accountId: string, tenantId: string): Promise<Activity[]>;
    findByOwnerId(ownerId: string, tenantId: string): Promise<Activity[]>;
}
