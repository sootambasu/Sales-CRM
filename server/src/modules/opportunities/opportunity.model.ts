import { BaseEntity, OpportunityStage, ForecastCategory, RiskLevel } from '../../shared/types/common';

export interface Opportunity extends BaseEntity {
    name: string;
    accountId: string;
    contactId: string | null;
    ownerId: string;
    stage: OpportunityStage;
    stageRank: number;
    probability: number;
    amount: number;
    weightedValue: number;
    expectedCloseDate: string;
    actualCloseDate: string | null;
    stageEntryDate: string;
    lastActivityDate: string | null;
    forecastCategory: ForecastCategory;
    riskScore: number;
    riskLevel: RiskLevel;
    isStagnant: boolean;
    isOverdue: boolean;
    source: string;
    lostReason: string | null;
    notes: string;
}
