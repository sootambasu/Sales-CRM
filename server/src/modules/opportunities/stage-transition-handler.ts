// ─── Stage Transition Handler ─────────────────────────────────────────────────
// Encapsulates all side-effects of an opportunity stage change:
//   - StageHistory record
//   - Probability recalculation (auto mode)
//   - Weighted value recalculation
//   - Slippage detection
//   - Risk recalculation
//   - Forecast recalculation
// ──────────────────────────────────────────────────────────────────────────────

import { Opportunity } from './opportunity.model';
import { StageHistory } from '../stage-history/stage-history.model';
import { OpportunityStage } from '../../shared/types/common';
import { getStageConfig, RISK_CONFIG } from '../../config/stage-pipeline.config';
import { assessRisk } from './risk-engine';
import { classifyForecast } from './forecast-engine';
import { generateId } from '../../shared/utils/id-generator';
import { now, daysBetween } from '../../shared/utils/date.utils';

export interface StageTransitionResult {
    updatedOpportunity: Partial<Opportunity>;
    stageHistoryRecord: Omit<StageHistory, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted'>;
    slippageDetected: boolean;
}

export function handleStageTransition(
    current: Opportunity,
    newStage: OpportunityStage,
    changedBy: string,
    newExpectedCloseDate?: string
): StageTransitionResult {
    const stageConfig = getStageConfig(newStage);
    const timestamp = now();

    // Calculate days in previous stage
    const daysInPreviousStage = daysBetween(current.stageEntryDate, timestamp);

    // Detect slippage: close date moved later
    const slippageDetected = newExpectedCloseDate
        ? new Date(newExpectedCloseDate) > new Date(current.expectedCloseDate)
        : false;

    // Build updated opportunity fields
    const probability = stageConfig.defaultProbability;
    const amount = current.amount;
    const weightedValue = amount * (probability / 100);

    // Build temporary opportunity for risk/forecast calculation
    const tempOpp: Opportunity = {
        ...current,
        stage: newStage,
        stageRank: stageConfig.rank,
        probability,
        weightedValue,
        stageEntryDate: timestamp,
        expectedCloseDate: newExpectedCloseDate || current.expectedCloseDate,
    };

    const riskAssessment = assessRisk(tempOpp, RISK_CONFIG);
    const forecastCategory = classifyForecast(tempOpp);

    const updatedOpportunity: Partial<Opportunity> = {
        stage: newStage,
        stageRank: stageConfig.rank,
        probability,
        weightedValue,
        stageEntryDate: timestamp,
        forecastCategory,
        riskScore: riskAssessment.riskScore,
        riskLevel: riskAssessment.riskLevel,
        updatedAt: timestamp,
        ...(newExpectedCloseDate ? { expectedCloseDate: newExpectedCloseDate } : {}),
        ...(newStage === 'ClosedWon' ? { actualCloseDate: timestamp } : {}),
    };

    const stageHistoryRecord = {
        tenantId: current.tenantId,
        opportunityId: current.id,
        fromStage: current.stage,
        toStage: newStage,
        changedBy,
        changedAt: timestamp,
        daysInPreviousStage,
        createdBy: changedBy,
    };

    return {
        updatedOpportunity,
        stageHistoryRecord,
        slippageDetected,
    };
}
