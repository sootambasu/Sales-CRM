// ─── Hierarchical Forecasting Models ──────────────────────────────────────────

import { BaseEntity } from '../../../shared/types/common';

export type ForecastPeriod = 'Monthly' | 'Quarterly' | 'Yearly';
export type ForecastType = 'Revenue' | 'Quantity' | 'Custom';
export type ForecastCategory = 'Pipeline' | 'BestCase' | 'Commit' | 'Closed' | 'Omitted';

export interface ForecastDefinition extends BaseEntity {
    name: string;
    forecastType: ForecastType;
    period: ForecastPeriod;
    fiscalYearStart: number;        // 1-12, month
    objectApiName: string;          // usually 'Opportunity'
    amountField: string;            // field to sum
    dateField: string;              // field to determine period
    categoryField: string;          // forecastCategory field
    isActive: boolean;
}

export interface ForecastEntry extends BaseEntity {
    forecastDefinitionId: string;
    periodKey: string;              // e.g. '2026-Q1', '2026-03'
    ownerId: string;                // user or territory
    ownerType: 'User' | 'Territory' | 'Team';
    forecastCategory: ForecastCategory;
    amount: number;
    adjustedAmount: number;         // manager override
    closedAmount: number;           // actual won
    pipelineAmount: number;
    bestCaseAmount: number;
    commitAmount: number;
    quotaAmount: number;            // target
    ownerName: string;
    parentOwnerId: string | null;   // manager → hierarchical rollup
}

// ── Adjustment ───────────────────────────────────────────────────────────────
export interface ForecastAdjustment extends BaseEntity {
    forecastEntryId: string;
    adjustedBy: string;
    previousAmount: number;
    newAmount: number;
    reason: string;
}

// ── Rollup Result (computed, not stored) ─────────────────────────────────────
export interface ForecastRollupNode {
    entry: ForecastEntry;
    children: ForecastRollupNode[];
    rollupTotal: number;            // sum of self + descendants
    rollupAdjusted: number;
    rollupClosed: number;
    quotaAttainment: number;        // rollupClosed / quota %
}
