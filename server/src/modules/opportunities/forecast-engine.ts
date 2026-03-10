// ─── Forecast Engine ──────────────────────────────────────────────────────────
// Standalone module for classifying opportunities into forecast buckets.
// Supports stage-based rules, probability-based rules, and manual overrides.
// ──────────────────────────────────────────────────────────────────────────────

import { Opportunity } from './opportunity.model';
import { ForecastCategory, OpportunityStage } from '../../shared/types/common';

export interface ManualOverride {
    category: ForecastCategory;
    overriddenBy: string;
    overriddenAt: string;
    reason?: string;
}

export function classifyForecast(
    opportunity: Opportunity,
    override?: ManualOverride | null
): ForecastCategory {
    // Manual override always wins
    if (override?.category) {
        return override.category;
    }

    const { stage, probability } = opportunity;

    // Closed states
    if (stage === 'ClosedLost') return 'Omitted';
    if (stage === 'ClosedWon') return 'Commit';

    // Stage + probability rules
    if (stage === 'Negotiation' && probability >= 80) return 'Commit';
    if (['Proposal', 'Negotiation'].includes(stage) && probability >= 50) return 'BestCase';

    return 'Pipeline';
}

// ─── Forecast Aggregation ─────────────────────────────────────────────────────
export interface ForecastSummary {
    commitValue: number;
    bestCaseValue: number;
    pipelineValue: number;
    omittedValue: number;
    totalPipeline: number;
    weightedPipeline: number;
}

export function aggregateForecast(opportunities: Opportunity[]): ForecastSummary {
    const summary: ForecastSummary = {
        commitValue: 0,
        bestCaseValue: 0,
        pipelineValue: 0,
        omittedValue: 0,
        totalPipeline: 0,
        weightedPipeline: 0,
    };

    for (const opp of opportunities) {
        switch (opp.forecastCategory) {
            case 'Commit':
                summary.commitValue += opp.amount;
                break;
            case 'BestCase':
                summary.bestCaseValue += opp.amount;
                break;
            case 'Pipeline':
                summary.pipelineValue += opp.amount;
                break;
            case 'Omitted':
                summary.omittedValue += opp.amount;
                break;
        }

        if (opp.stage !== 'ClosedLost') {
            summary.totalPipeline += opp.amount;
            summary.weightedPipeline += opp.weightedValue;
        }
    }

    return summary;
}
