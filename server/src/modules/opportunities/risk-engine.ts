// ─── Risk Engine ──────────────────────────────────────────────────────────────
// Standalone module for opportunity risk assessment.
// Designed to be usable independently of any service or repository layer.
// ──────────────────────────────────────────────────────────────────────────────

import { Opportunity } from './opportunity.model';
import { RiskLevel } from '../../shared/types/common';

export interface RiskConfig {
    probabilityThreshold: number;   // e.g. 30
    highValueThreshold: number;     // e.g. 100,000
}

export interface RiskAssessment {
    riskScore: number;        // 0-100
    riskLevel: RiskLevel;
    factors: string[];
}

export function assessRisk(opportunity: Opportunity, config: RiskConfig): RiskAssessment {
    let score = 0;
    const factors: string[] = [];

    // +25 if stagnant (no activity in >14 days)
    if (opportunity.isStagnant) {
        score += 25;
        factors.push('Stagnant — no recent activity');
    }

    // +25 if overdue (expected close date has passed)
    if (opportunity.isOverdue) {
        score += 25;
        factors.push('Overdue — past expected close date');
    }

    // +25 if probability below threshold
    if (opportunity.probability < config.probabilityThreshold) {
        score += 25;
        factors.push(`Low probability (${opportunity.probability}% < ${config.probabilityThreshold}%)`);
    }

    // +25 if high deal value
    if (opportunity.amount > config.highValueThreshold) {
        score += 25;
        factors.push(`High deal value ($${opportunity.amount.toLocaleString()} > $${config.highValueThreshold.toLocaleString()})`);
    }

    const riskLevel: RiskLevel =
        score >= 75 ? 'Critical' :
            score >= 50 ? 'High' :
                score >= 25 ? 'Medium' : 'Low';

    return { riskScore: score, riskLevel, factors };
}
