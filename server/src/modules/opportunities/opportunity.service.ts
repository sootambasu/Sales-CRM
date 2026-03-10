// ─── Opportunity Service ──────────────────────────────────────────────────────
// Complete opportunity lifecycle management including creation, updates, stage
// transitions, activity tracking, and risk/forecast recalculation.
// Pipeline: ClosedWon → auto-creates Draft Order.
// ──────────────────────────────────────────────────────────────────────────────

import { Opportunity } from './opportunity.model';
import { IOpportunityRepository } from './opportunity.repository';
import { IStageHistoryRepository } from '../stage-history/stage-history.repository';
import { IAuditLogRepository } from '../audit-log/audit-log.repository';
import { OrderService } from '../orders/order.service';
import { CreateOpportunityDto, UpdateOpportunityDto } from './opportunity.dto';
import { handleStageTransition } from './stage-transition-handler';
import { assessRisk } from './risk-engine';
import { classifyForecast } from './forecast-engine';
import { RISK_CONFIG, getStageConfig, isClosedStage, STAGNATION_THRESHOLD_DAYS } from '../../config/stage-pipeline.config';
import { generateId } from '../../shared/utils/id-generator';
import { IEventBus } from '../../infrastructure/event-bus/event-bus';
import { RecordCreatedEvent, RecordUpdatedEvent } from '../../infrastructure/event-bus/domain-events';
import { now, isBeforeToday, daysAgo } from '../../shared/utils/date.utils';
import { NotFoundError } from '../../shared/errors';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import logger from '../../shared/utils/logger';

export class OpportunityService {
    constructor(
        private readonly opportunityRepo: IOpportunityRepository,
        private readonly stageHistoryRepo: IStageHistoryRepository,
        private readonly auditLogRepo: IAuditLogRepository,
        private readonly orderService?: OrderService,
        private readonly eventBus?: IEventBus
    ) { }

    // ── Create ──────────────────────────────────────────────────────────────────
    async create(dto: CreateOpportunityDto, tenantId: string, userId: string): Promise<Opportunity> {
        const stageConfig = getStageConfig(dto.stage || 'Prospecting');
        const timestamp = now();
        const id = generateId();

        const probability = stageConfig.defaultProbability;
        const weightedValue = dto.amount * (probability / 100);

        const opportunity: Partial<Opportunity> & { tenantId: string } = {
            id,
            tenantId,
            name: dto.name,
            accountId: dto.accountId,
            contactId: dto.contactId || null,
            ownerId: dto.ownerId,
            stage: dto.stage || 'Prospecting',
            stageRank: stageConfig.rank,
            probability,
            amount: dto.amount,
            weightedValue,
            expectedCloseDate: dto.expectedCloseDate,
            actualCloseDate: null,
            stageEntryDate: timestamp,
            lastActivityDate: null,
            forecastCategory: stageConfig.forecastCategory,
            riskScore: 0,
            riskLevel: 'Low',
            isStagnant: false,
            isOverdue: false,
            source: dto.source || '',
            lostReason: null,
            notes: dto.notes || '',
            createdBy: userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false,
        };

        // Calculate initial risk
        const riskResult = assessRisk(opportunity as Opportunity, RISK_CONFIG);
        opportunity.riskScore = riskResult.riskScore;
        opportunity.riskLevel = riskResult.riskLevel;

        // Calculate forecast category
        opportunity.forecastCategory = classifyForecast(opportunity as Opportunity);

        const created = await this.opportunityRepo.create(opportunity);

        // Insert initial stage history
        await this.stageHistoryRepo.create({
            tenantId,
            opportunityId: id,
            fromStage: null,
            toStage: dto.stage || 'Prospecting',
            changedBy: userId,
            changedAt: timestamp,
            daysInPreviousStage: null,
            createdBy: userId,
        });

        // Audit log
        await this.auditLogRepo.create({
            tenantId,
            entityType: 'Opportunity',
            entityId: id,
            action: 'Create',
            changes: { created: { before: null, after: dto } },
            performedBy: userId,
            performedAt: timestamp,
            ipAddress: '',
            createdBy: userId,
        });

        logger.info(`Opportunity created: ${id}`, { tenantId, stage: opportunity.stage });

        // Emit domain event for platform engines (field audit, workflows, etc.)
        if (this.eventBus) {
            await this.eventBus.publish({
                eventId: generateId(),
                eventType: 'RecordCreated',
                tenantId,
                timestamp: timestamp,
                userId,
                entityType: 'Opportunity',
                entityId: id,
                newRecord: created as unknown as Record<string, unknown>,
            } as RecordCreatedEvent);
        }

        return created;
    }

    // ── Update (with stage change detection) ────────────────────────────────────
    async update(
        id: string,
        tenantId: string,
        dto: UpdateOpportunityDto,
        userId: string
    ): Promise<Opportunity> {
        const current = await this.opportunityRepo.findById(id, tenantId);
        if (!current) throw new NotFoundError('Opportunity', id);

        // Detect stage change
        if (dto.stage && dto.stage !== current.stage) {
            return this.handleStageChange(current, dto.stage, dto.expectedCloseDate, userId);
        }

        // Regular update (no stage change)
        const updates: Partial<Opportunity> = { ...dto, updatedAt: now() };

        // Recalculate weighted value if amount or probability changed
        if (dto.amount !== undefined || dto.probability !== undefined) {
            const amount = dto.amount ?? current.amount;
            const probability = dto.probability ?? current.probability;
            updates.weightedValue = amount * (probability / 100);
        }

        // Recalculate forecast if override provided
        if (dto.forecastCategory) {
            updates.forecastCategory = dto.forecastCategory;
        }

        const updated = await this.opportunityRepo.update(id, tenantId, updates);

        // Recalculate risk
        const riskResult = assessRisk(updated, RISK_CONFIG);
        if (riskResult.riskScore !== updated.riskScore) {
            await this.opportunityRepo.update(id, tenantId, {
                riskScore: riskResult.riskScore,
                riskLevel: riskResult.riskLevel,
            });
        }

        // Audit
        await this.auditLogRepo.create({
            tenantId,
            entityType: 'Opportunity',
            entityId: id,
            action: 'Update',
            changes: { updated: { before: current, after: dto } },
            performedBy: userId,
            performedAt: now(),
            ipAddress: '',
            createdBy: userId,
        });

        // Emit domain event for platform engines
        if (this.eventBus) {
            const changedFields = Object.keys(dto).filter(
                k => (current as any)[k] !== (dto as any)[k]
            );
            await this.eventBus.publish({
                eventId: generateId(),
                eventType: 'RecordUpdated',
                tenantId,
                timestamp: now(),
                userId,
                entityType: 'Opportunity',
                entityId: id,
                previousRecord: current as unknown as Record<string, unknown>,
                newRecord: updated as unknown as Record<string, unknown>,
                changedFields,
            } as RecordUpdatedEvent);
        }

        return updated;
    }

    // ── Stage Change ────────────────────────────────────────────────────────────
    private async handleStageChange(
        current: Opportunity,
        newStage: typeof current.stage,
        newExpectedCloseDate: string | undefined,
        userId: string
    ): Promise<Opportunity> {
        const result = handleStageTransition(current, newStage, userId, newExpectedCloseDate);

        // Update opportunity
        const updated = await this.opportunityRepo.update(
            current.id,
            current.tenantId,
            result.updatedOpportunity
        );

        // Insert stage history
        await this.stageHistoryRepo.create({
            ...result.stageHistoryRecord,
            createdBy: userId,
        } as any);

        // ── Pipeline: ClosedWon → auto-create Draft Order ──────────────
        let autoCreatedOrderId: string | null = null;
        if (newStage === 'ClosedWon' && this.orderService) {
            const order = await this.orderService.create(
                {
                    opportunityId: current.id,
                    accountId: current.accountId,
                    totalAmount: current.amount,
                    orderDate: now(),
                    status: 'Draft',
                },
                current.tenantId,
                userId
            );
            autoCreatedOrderId = order.id;

            logger.info(`Pipeline: ClosedWon auto-created Order ${order.orderNumber}`, {
                tenantId: current.tenantId,
                opportunityId: current.id,
                orderId: order.id,
                orderNumber: order.orderNumber,
                totalAmount: current.amount,
            });
        }

        // Audit
        await this.auditLogRepo.create({
            tenantId: current.tenantId,
            entityType: 'Opportunity',
            entityId: current.id,
            action: 'StageChange',
            changes: {
                stage: { before: current.stage, after: newStage },
                slippageDetected: { before: null, after: result.slippageDetected },
                ...(autoCreatedOrderId ? { pipelineOrderCreated: { before: null, after: autoCreatedOrderId } } : {}),
            },
            performedBy: userId,
            performedAt: now(),
            ipAddress: '',
            createdBy: userId,
        });

        if (result.slippageDetected) {
            logger.warn(`Slippage detected for opportunity ${current.id}`, {
                tenantId: current.tenantId,
                fromCloseDate: current.expectedCloseDate,
                toCloseDate: newExpectedCloseDate,
            });
        }

        return updated;
    }

    // ── Activity Update ─────────────────────────────────────────────────────────
    async updateLastActivity(opportunityId: string, tenantId: string, activityDate: string): Promise<void> {
        const opp = await this.opportunityRepo.findById(opportunityId, tenantId);
        if (!opp) return;

        const stagnantThreshold = daysAgo(STAGNATION_THRESHOLD_DAYS);
        const isStagnant = new Date(activityDate) < stagnantThreshold;

        await this.opportunityRepo.update(opportunityId, tenantId, {
            lastActivityDate: activityDate,
            isStagnant,
            updatedAt: now(),
        });
    }

    // ── Queries ─────────────────────────────────────────────────────────────────
    async findById(id: string, tenantId: string): Promise<Opportunity> {
        const opp = await this.opportunityRepo.findById(id, tenantId);
        if (!opp) throw new NotFoundError('Opportunity', id);
        return opp;
    }

    async findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<Opportunity>> {
        return this.opportunityRepo.findAll(tenantId, query);
    }

    async findByAccountId(accountId: string, tenantId: string): Promise<Opportunity[]> {
        return this.opportunityRepo.findByAccountId(accountId, tenantId);
    }

    async findOpen(tenantId: string): Promise<Opportunity[]> {
        return this.opportunityRepo.findOpen(tenantId);
    }

    async softDelete(id: string, tenantId: string, userId: string): Promise<void> {
        const opp = await this.opportunityRepo.findById(id, tenantId);
        if (!opp) throw new NotFoundError('Opportunity', id);

        await this.opportunityRepo.softDelete(id, tenantId);

        await this.auditLogRepo.create({
            tenantId,
            entityType: 'Opportunity',
            entityId: id,
            action: 'Delete',
            changes: { deleted: { before: opp, after: null } },
            performedBy: userId,
            performedAt: now(),
            ipAddress: '',
            createdBy: userId,
        });
    }
}
