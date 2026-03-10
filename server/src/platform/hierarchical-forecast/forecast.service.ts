// ─── Hierarchical Forecasting Service ─────────────────────────────────────────

import {
    ForecastDefinition, ForecastEntry, ForecastAdjustment,
    ForecastRollupNode, ForecastCategory,
} from './models/forecast.models';
import {
    IForecastDefinitionRepository, IForecastEntryRepository,
    IForecastAdjustmentRepository,
} from './forecast.repository';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import logger from '../../shared/utils/logger';

export class HierarchicalForecastService {
    constructor(
        private readonly defRepo: IForecastDefinitionRepository,
        private readonly entryRepo: IForecastEntryRepository,
        private readonly adjustmentRepo: IForecastAdjustmentRepository
    ) { }

    // ── Definitions ──────────────────────────────────────────────────────────
    async createDefinition(dto: Partial<ForecastDefinition> & { tenantId: string }, userId: string): Promise<ForecastDefinition> {
        return this.defRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async listDefinitions(tenantId: string): Promise<ForecastDefinition[]> {
        return this.defRepo.findActive(tenantId);
    }

    // ── Entries ──────────────────────────────────────────────────────────────
    async createEntry(dto: Partial<ForecastEntry> & { tenantId: string }, userId: string): Promise<ForecastEntry> {
        return this.entryRepo.create({
            ...dto, id: generateId(), adjustedAmount: dto.adjustedAmount ?? dto.amount ?? 0,
            createdBy: userId, createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async getEntriesByPeriod(forecastDefId: string, periodKey: string, tenantId: string): Promise<ForecastEntry[]> {
        return this.entryRepo.findByPeriod(forecastDefId, periodKey, tenantId);
    }

    async getOwnerEntries(ownerId: string, tenantId: string): Promise<ForecastEntry[]> {
        return this.entryRepo.findByOwner(ownerId, tenantId);
    }

    // ── Adjustments ──────────────────────────────────────────────────────────
    async adjustForecast(
        entryId: string,
        tenantId: string,
        newAmount: number,
        reason: string,
        userId: string
    ): Promise<ForecastEntry> {
        const entry = await this.entryRepo.findById(entryId, tenantId);
        if (!entry) throw new Error(`Forecast entry not found: ${entryId}`);

        // Log adjustment
        await this.adjustmentRepo.create({
            tenantId,
            id: generateId(),
            forecastEntryId: entryId,
            adjustedBy: userId,
            previousAmount: entry.adjustedAmount,
            newAmount,
            reason,
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });

        // Update entry
        const updated = await this.entryRepo.update(entryId, tenantId, {
            adjustedAmount: newAmount,
            updatedAt: now(),
        });

        logger.info(`[Forecast] Adjusted entry ${entryId}: ${entry.adjustedAmount} → ${newAmount}`, { tenantId });
        return updated;
    }

    async getAdjustmentHistory(entryId: string, tenantId: string): Promise<ForecastAdjustment[]> {
        return this.adjustmentRepo.findByEntry(entryId, tenantId);
    }

    // ── Hierarchical Rollup ──────────────────────────────────────────────────
    async getHierarchicalRollup(
        forecastDefId: string,
        periodKey: string,
        tenantId: string
    ): Promise<ForecastRollupNode[]> {
        const entries = await this.entryRepo.findByPeriod(forecastDefId, periodKey, tenantId);
        const entryMap = new Map<string, ForecastEntry>();
        entries.forEach(e => entryMap.set(e.ownerId, e));

        // Find root entries (no parent)
        const roots = entries.filter(e => !e.parentOwnerId);

        const buildNode = (entry: ForecastEntry): ForecastRollupNode => {
            const children = entries
                .filter(e => e.parentOwnerId === entry.ownerId)
                .map(e => buildNode(e));

            const childRollupTotal = children.reduce((sum, c) => sum + c.rollupTotal, 0);
            const childRollupAdjusted = children.reduce((sum, c) => sum + c.rollupAdjusted, 0);
            const childRollupClosed = children.reduce((sum, c) => sum + c.rollupClosed, 0);

            const rollupTotal = entry.amount + childRollupTotal;
            const rollupAdjusted = entry.adjustedAmount + childRollupAdjusted;
            const rollupClosed = entry.closedAmount + childRollupClosed;

            return {
                entry,
                children,
                rollupTotal,
                rollupAdjusted,
                rollupClosed,
                quotaAttainment: entry.quotaAmount > 0
                    ? Math.round((rollupClosed / entry.quotaAmount) * 10000) / 100
                    : 0,
            };
        };

        return roots.map(r => buildNode(r));
    }

    // ── Summary ──────────────────────────────────────────────────────────────
    async getPeriodSummary(
        forecastDefId: string,
        periodKey: string,
        tenantId: string
    ): Promise<{
        totalPipeline: number; totalBestCase: number; totalCommit: number;
        totalClosed: number; totalQuota: number; attainmentPct: number;
    }> {
        const entries = await this.entryRepo.findByPeriod(forecastDefId, periodKey, tenantId);
        const summary = {
            totalPipeline: 0, totalBestCase: 0, totalCommit: 0,
            totalClosed: 0, totalQuota: 0, attainmentPct: 0,
        };

        for (const e of entries) {
            summary.totalPipeline += e.pipelineAmount;
            summary.totalBestCase += e.bestCaseAmount;
            summary.totalCommit += e.commitAmount;
            summary.totalClosed += e.closedAmount;
            summary.totalQuota += e.quotaAmount;
        }

        summary.attainmentPct = summary.totalQuota > 0
            ? Math.round((summary.totalClosed / summary.totalQuota) * 10000) / 100
            : 0;

        return summary;
    }
}
