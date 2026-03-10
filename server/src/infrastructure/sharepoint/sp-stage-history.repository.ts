import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IStageHistoryRepository } from '../../modules/stage-history/stage-history.repository';
import { StageHistory } from '../../modules/stage-history/stage-history.model';
import { SP_LISTS } from '../../config/sharepoint.config';

export class SPStageHistoryRepository extends BaseSharePointRepository<StageHistory> implements IStageHistoryRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.StageHistory); }

    async findByOpportunityId(opportunityId: string, tenantId: string): Promise<StageHistory[]> {
        return this.findByField('opportunityId', opportunityId, tenantId);
    }
}
