// ─── Weekly Forecast Snapshot Job ─────────────────────────────────────────────
// Runs Monday 6:00 AM. Creates a ForecastSnapshot record per tenant
// with aggregated pipeline data for trend analysis over time.
// ──────────────────────────────────────────────────────────────────────────────

import { IOpportunityRepository } from '../modules/opportunities/opportunity.repository';
import { IForecastSnapshotRepository } from '../modules/snapshot/snapshot.repository';
import { ITenantRepository } from '../modules/tenants/tenant.repository';
import { aggregateForecast } from '../modules/opportunities/forecast-engine';
import { now, getQuarterLabel } from '../shared/utils/date.utils';
import { generateId } from '../shared/utils/id-generator';
import logger from '../shared/utils/logger';

export class WeeklySnapshotJob {
    constructor(
        private readonly opportunityRepo: IOpportunityRepository,
        private readonly snapshotRepo: IForecastSnapshotRepository,
        private readonly tenantRepo: ITenantRepository
    ) { }

    async execute(): Promise<void> {
        logger.info('[WeeklySnapshotJob] Starting weekly forecast snapshot');
        const startTime = Date.now();

        try {
            const tenants = await this.tenantRepo.findAll('*', { pageSize: 1000 });

            for (const tenant of tenants.data) {
                try {
                    await this.processTenant(tenant.id);
                } catch (err) {
                    logger.error(`[WeeklySnapshotJob] Error processing tenant ${tenant.id}`, { error: (err as Error).message });
                }
            }

            const duration = Date.now() - startTime;
            logger.info(`[WeeklySnapshotJob] Completed in ${duration}ms`);
        } catch (err) {
            logger.error('[WeeklySnapshotJob] Fatal error', { error: (err as Error).message });
        }
    }

    private async processTenant(tenantId: string): Promise<void> {
        const allOpps = await this.opportunityRepo.findAll(tenantId, { pageSize: 5000 });
        const opps = allOpps.data.filter(o => !o.isDeleted);
        const forecast = aggregateForecast(opps);

        const wonOpps = opps.filter(o => o.stage === 'ClosedWon');
        const wonValue = wonOpps.reduce((sum, o) => sum + o.amount, 0);

        // Stage distribution
        const stageDistribution: Record<string, { count: number; value: number }> = {};
        for (const opp of opps) {
            if (!stageDistribution[opp.stage]) stageDistribution[opp.stage] = { count: 0, value: 0 };
            stageDistribution[opp.stage].count++;
            stageDistribution[opp.stage].value += opp.amount;
        }

        // Owner distribution
        const ownerDistribution: Record<string, { count: number; value: number }> = {};
        for (const opp of opps) {
            if (!ownerDistribution[opp.ownerId]) ownerDistribution[opp.ownerId] = { count: 0, value: 0 };
            ownerDistribution[opp.ownerId].count++;
            ownerDistribution[opp.ownerId].value += opp.amount;
        }

        const timestamp = now();

        await this.snapshotRepo.create({
            id: generateId(),
            tenantId,
            snapshotDate: timestamp,
            period: getQuarterLabel(),
            ownerId: null,
            totalPipeline: forecast.totalPipeline,
            weightedPipeline: forecast.weightedPipeline,
            commitValue: forecast.commitValue,
            bestCaseValue: forecast.bestCaseValue,
            wonValue,
            stageDistribution,
            ownerDistribution,
            createdBy: 'system',
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false,
        });

        logger.info(`[WeeklySnapshotJob] Snapshot created for tenant ${tenantId}`, {
            totalPipeline: forecast.totalPipeline,
            weightedPipeline: forecast.weightedPipeline,
        });
    }
}
