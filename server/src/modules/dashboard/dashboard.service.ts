// ─── Dashboard Service ────────────────────────────────────────────────────────
// Aggregates data from multiple repositories to produce executive KPIs,
// funnel data, forecast buckets, owner performance, and risk summaries.
// All aggregation happens in-memory (API layer), not in SharePoint.
// ──────────────────────────────────────────────────────────────────────────────

import { IOpportunityRepository } from '../opportunities/opportunity.repository';
import { IForecastSnapshotRepository } from '../snapshot/snapshot.repository';
import { IAccountRepository } from '../accounts/account.repository';
import { IActivityRepository } from '../activities/activity.repository';
import { aggregateForecast } from '../opportunities/forecast-engine';
import { OpportunityStage, OPPORTUNITY_STAGES } from '../../shared/types/common';

export interface DashboardKPIs {
    totalPipeline: number;
    weightedPipeline: number;
    wonRevenue: number;
    winRate: number;
    avgDealSize: number;
    openOpportunities: number;
    totalAccounts: number;
    activitiesThisMonth: number;
}

export interface FunnelData {
    stage: string;
    count: number;
    value: number;
}

export interface OwnerPerformance {
    ownerId: string;
    deals: number;
    totalValue: number;
    wonValue: number;
    winRate: number;
}

export interface RiskSummary {
    low: number;
    medium: number;
    high: number;
    critical: number;
    criticalDeals: Array<{ id: string; name: string; amount: number; riskScore: number }>;
}

export interface DashboardData {
    kpis: DashboardKPIs;
    funnel: FunnelData[];
    forecast: ReturnType<typeof aggregateForecast>;
    ownerPerformance: OwnerPerformance[];
    riskSummary: RiskSummary;
}

export class DashboardService {
    constructor(
        private readonly opportunityRepo: IOpportunityRepository,
        private readonly snapshotRepo: IForecastSnapshotRepository,
        private readonly accountRepo: IAccountRepository,
        private readonly activityRepo: IActivityRepository
    ) { }

    async getDashboard(tenantId: string): Promise<DashboardData> {
        // Fetch all open opportunities
        const allOpps = await this.opportunityRepo.findAll(tenantId, { pageSize: 5000 });
        const opps = allOpps.data.filter(o => !o.isDeleted);

        const openOpps = opps.filter(o => o.stage !== 'ClosedWon' && o.stage !== 'ClosedLost');
        const wonOpps = opps.filter(o => o.stage === 'ClosedWon');
        const lostOpps = opps.filter(o => o.stage === 'ClosedLost');
        const closedOpps = [...wonOpps, ...lostOpps];

        // KPIs
        const totalPipeline = openOpps.reduce((sum, o) => sum + o.amount, 0);
        const weightedPipeline = openOpps.reduce((sum, o) => sum + o.weightedValue, 0);
        const wonRevenue = wonOpps.reduce((sum, o) => sum + o.amount, 0);
        const winRate = closedOpps.length > 0 ? (wonOpps.length / closedOpps.length) * 100 : 0;
        const avgDealSize = openOpps.length > 0 ? totalPipeline / openOpps.length : 0;
        const totalAccounts = await this.accountRepo.count(tenantId);

        // Funnel
        const funnel: FunnelData[] = OPPORTUNITY_STAGES
            .filter(s => s !== 'ClosedWon' && s !== 'ClosedLost')
            .map(stage => {
                const stageOpps = openOpps.filter(o => o.stage === stage);
                return {
                    stage,
                    count: stageOpps.length,
                    value: stageOpps.reduce((sum, o) => sum + o.amount, 0),
                };
            });

        // Forecast
        const forecast = aggregateForecast(opps);

        // Owner Performance
        const ownerMap = new Map<string, { deals: number; totalValue: number; wonValue: number; wonDeals: number; closedDeals: number }>();
        for (const opp of opps) {
            const entry = ownerMap.get(opp.ownerId) || { deals: 0, totalValue: 0, wonValue: 0, wonDeals: 0, closedDeals: 0 };
            entry.deals++;
            entry.totalValue += opp.amount;
            if (opp.stage === 'ClosedWon') { entry.wonValue += opp.amount; entry.wonDeals++; entry.closedDeals++; }
            if (opp.stage === 'ClosedLost') { entry.closedDeals++; }
            ownerMap.set(opp.ownerId, entry);
        }
        const ownerPerformance: OwnerPerformance[] = Array.from(ownerMap.entries()).map(([ownerId, data]) => ({
            ownerId,
            deals: data.deals,
            totalValue: data.totalValue,
            wonValue: data.wonValue,
            winRate: data.closedDeals > 0 ? (data.wonDeals / data.closedDeals) * 100 : 0,
        }));

        // Risk Summary
        const riskSummary: RiskSummary = { low: 0, medium: 0, high: 0, critical: 0, criticalDeals: [] };
        for (const opp of openOpps) {
            switch (opp.riskLevel) {
                case 'Low': riskSummary.low++; break;
                case 'Medium': riskSummary.medium++; break;
                case 'High': riskSummary.high++; break;
                case 'Critical':
                    riskSummary.critical++;
                    riskSummary.criticalDeals.push({ id: opp.id, name: opp.name, amount: opp.amount, riskScore: opp.riskScore });
                    break;
            }
        }

        return {
            kpis: { totalPipeline, weightedPipeline, wonRevenue, winRate, avgDealSize, openOpportunities: openOpps.length, totalAccounts, activitiesThisMonth: 0 },
            funnel,
            forecast,
            ownerPerformance,
            riskSummary,
        };
    }
}
