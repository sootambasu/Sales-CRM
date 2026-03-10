import { StageConfig, OpportunityStage } from '../shared/types/common';

// ─── Stage Pipeline Configuration ─────────────────────────────────────────────
// Maps each stage to its rank, default probability, and default forecast bucket.
// This is the single source of truth for stage behavior.
// ───────────────────────────────────────────────────────────────────────────────

export const STAGE_PIPELINE: StageConfig[] = [
    { stage: 'Prospecting', rank: 1, defaultProbability: 10, forecastCategory: 'Pipeline' },
    { stage: 'Qualification', rank: 2, defaultProbability: 20, forecastCategory: 'Pipeline' },
    { stage: 'NeedsAnalysis', rank: 3, defaultProbability: 40, forecastCategory: 'Pipeline' },
    { stage: 'Proposal', rank: 4, defaultProbability: 60, forecastCategory: 'BestCase' },
    { stage: 'Negotiation', rank: 5, defaultProbability: 80, forecastCategory: 'Commit' },
    { stage: 'ClosedWon', rank: 6, defaultProbability: 100, forecastCategory: 'Commit' },
    { stage: 'ClosedLost', rank: 7, defaultProbability: 0, forecastCategory: 'Omitted' },
];

export function getStageConfig(stage: OpportunityStage): StageConfig {
    const config = STAGE_PIPELINE.find(s => s.stage === stage);
    if (!config) throw new Error(`Unknown stage: ${stage}`);
    return config;
}

export function isClosedStage(stage: OpportunityStage): boolean {
    return stage === 'ClosedWon' || stage === 'ClosedLost';
}

export const STAGNATION_THRESHOLD_DAYS = 14;

export const RISK_CONFIG = {
    probabilityThreshold: 30,      // +25 risk if prob < this
    highValueThreshold: 100000,    // +25 risk if amount > this
    stagnationDays: STAGNATION_THRESHOLD_DAYS,
};
