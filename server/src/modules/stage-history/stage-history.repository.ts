import { IRepository } from '../../shared/types/repository';
import { StageHistory } from './stage-history.model';

export interface IStageHistoryRepository extends IRepository<StageHistory> {
    findByOpportunityId(opportunityId: string, tenantId: string): Promise<StageHistory[]>;
}
