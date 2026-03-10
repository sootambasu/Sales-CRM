import { BaseEntity, OpportunityStage } from '../../shared/types/common';

export interface StageHistory extends BaseEntity {
    opportunityId: string;
    fromStage: OpportunityStage | null;
    toStage: OpportunityStage;
    changedBy: string;
    changedAt: string;
    daysInPreviousStage: number | null;
}
