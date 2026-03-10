// ─── Nightly Risk Recalculation Job ───────────────────────────────────────────
// Runs at 2:00 AM daily. Updates overdue/stagnation flags and recalculates
// risk scores for all open opportunities across all tenants.
// ──────────────────────────────────────────────────────────────────────────────

import { IOpportunityRepository } from '../modules/opportunities/opportunity.repository';
import { ITenantRepository } from '../modules/tenants/tenant.repository';
import { IAuditLogRepository } from '../modules/audit-log/audit-log.repository';
import { assessRisk } from '../modules/opportunities/risk-engine';
import { RISK_CONFIG, STAGNATION_THRESHOLD_DAYS } from '../config/stage-pipeline.config';
import { isBeforeToday, daysAgo, now } from '../shared/utils/date.utils';
import logger from '../shared/utils/logger';

export class NightlyRiskJob {
    constructor(
        private readonly opportunityRepo: IOpportunityRepository,
        private readonly tenantRepo: ITenantRepository,
        private readonly auditLogRepo: IAuditLogRepository
    ) { }

    async execute(): Promise<void> {
        logger.info('[NightlyRiskJob] Starting nightly risk recalculation');
        const startTime = Date.now();

        try {
            // Get all active tenants
            const tenants = await this.tenantRepo.findAll('*', { pageSize: 1000 });
            let totalUpdated = 0;

            for (const tenant of tenants.data) {
                try {
                    const updated = await this.processTenant(tenant.id);
                    totalUpdated += updated;
                } catch (err) {
                    logger.error(`[NightlyRiskJob] Error processing tenant ${tenant.id}`, { error: (err as Error).message });
                }
            }

            const duration = Date.now() - startTime;
            logger.info(`[NightlyRiskJob] Completed in ${duration}ms. Updated ${totalUpdated} opportunities.`);
        } catch (err) {
            logger.error('[NightlyRiskJob] Fatal error', { error: (err as Error).message });
        }
    }

    private async processTenant(tenantId: string): Promise<number> {
        const openOpps = await this.opportunityRepo.findOpen(tenantId);
        let updated = 0;
        const stagnantThreshold = daysAgo(STAGNATION_THRESHOLD_DAYS);

        for (const opp of openOpps) {
            const isOverdue = isBeforeToday(opp.expectedCloseDate);
            const isStagnant = !opp.lastActivityDate || new Date(opp.lastActivityDate) < stagnantThreshold;

            const tempOpp = { ...opp, isOverdue, isStagnant };
            const risk = assessRisk(tempOpp, RISK_CONFIG);

            const needsUpdate =
                opp.isOverdue !== isOverdue ||
                opp.isStagnant !== isStagnant ||
                opp.riskScore !== risk.riskScore;

            if (needsUpdate) {
                await this.opportunityRepo.update(opp.id, tenantId, {
                    isOverdue,
                    isStagnant,
                    riskScore: risk.riskScore,
                    riskLevel: risk.riskLevel,
                    updatedAt: now(),
                });
                updated++;
            }
        }

        return updated;
    }
}
