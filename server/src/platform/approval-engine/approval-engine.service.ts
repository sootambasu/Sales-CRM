// ─── Approval Engine Service ──────────────────────────────────────────────────

import {
    ApprovalProcess, ApprovalInstance, ApprovalComment, StepResult,
    ApprovalStatus,
} from './models/approval.models';
import { IApprovalProcessRepository, IApprovalInstanceRepository } from './approval-engine.repository';
import { DynamicValidator } from '../schema-engine/dynamic-validator';
import { IEventBus } from '../../infrastructure/event-bus/event-bus';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import logger from '../../shared/utils/logger';

export class ApprovalEngineService {
    private validator = new DynamicValidator();

    constructor(
        private readonly processRepo: IApprovalProcessRepository,
        private readonly instanceRepo: IApprovalInstanceRepository,
        private readonly eventBus?: IEventBus
    ) { }

    // ── Submit for Approval ──────────────────────────────────────────────────
    async submitForApproval(
        objectApiName: string,
        entityId: string,
        record: Record<string, unknown>,
        submittedBy: string,
        tenantId: string,
        comments?: string
    ): Promise<ApprovalInstance> {
        // Find matching approval process
        const processes = await this.processRepo.findActiveByObject(objectApiName, tenantId);
        const matchingProcess = processes.find(p =>
            this.validator.evaluateGroup(p.entryCondition, record)
        );

        if (!matchingProcess) {
            throw new Error(`No active approval process matches for ${objectApiName}`);
        }

        const instance: Partial<ApprovalInstance> & { tenantId: string } = {
            id: generateId(),
            tenantId,
            processId: matchingProcess.id,
            processName: matchingProcess.name,
            objectApiName,
            entityId,
            submittedBy,
            submittedAt: now(),
            currentStep: 1,
            overallStatus: 'Pending',
            comments: comments ? [{
                userId: submittedBy,
                comment: comments,
                timestamp: now(),
                action: 'Submit',
            }] : [],
            stepResults: [],
            isLocked: matchingProcess.lockRecordOnSubmit,
            createdBy: submittedBy,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        };

        const created = await this.instanceRepo.create(instance);

        // Emit event
        if (this.eventBus) {
            await this.eventBus.publish({
                eventId: generateId(),
                eventType: 'ApprovalSubmitted',
                tenantId,
                timestamp: now(),
                userId: submittedBy,
                entityType: objectApiName,
                entityId,
                processId: matchingProcess.id,
                instanceId: created.id,
                currentStep: 1,
            } as any);
        }

        logger.info(`[ApprovalEngine] Submitted ${objectApiName}/${entityId} for approval`, {
            processName: matchingProcess.name, tenantId,
        });

        return created;
    }

    // ── Approve Step ─────────────────────────────────────────────────────────
    async approve(
        instanceId: string,
        approverId: string,
        tenantId: string,
        comment?: string
    ): Promise<ApprovalInstance> {
        const instance = await this.instanceRepo.findById(instanceId, tenantId);
        if (!instance) throw new Error(`Approval instance not found: ${instanceId}`);
        if (instance.overallStatus !== 'Pending') throw new Error('Approval is not pending');

        const process = await this.processRepo.findById(instance.processId, tenantId);
        if (!process) throw new Error('Approval process not found');

        const stepResult: StepResult = {
            stepNumber: instance.currentStep,
            approverId,
            status: 'Approved',
            comment: comment || '',
            timestamp: now(),
            delegatedFrom: null,
        };

        const updatedStepResults = [...instance.stepResults, stepResult];
        const updatedComments = comment
            ? [...instance.comments, { userId: approverId, comment, timestamp: now(), action: 'Approve' as const }]
            : instance.comments;

        const isLastStep = instance.currentStep >= process.approvalSteps.length;

        const updates: Partial<ApprovalInstance> = {
            stepResults: updatedStepResults,
            comments: updatedComments,
            updatedAt: now(),
        };

        if (isLastStep) {
            // Final approval
            updates.overallStatus = 'Approved';
            updates.isLocked = false;
            logger.info(`[ApprovalEngine] APPROVED: ${instance.objectApiName}/${instance.entityId}`, { tenantId });
        } else {
            // Move to next step
            updates.currentStep = instance.currentStep + 1;
        }

        const updated = await this.instanceRepo.update(instanceId, tenantId, updates);

        // Emit event
        if (this.eventBus) {
            await this.eventBus.publish({
                eventId: generateId(),
                eventType: isLastStep ? 'ApprovalCompleted' : 'ApprovalStepCompleted',
                tenantId,
                timestamp: now(),
                userId: approverId,
                entityType: instance.objectApiName,
                entityId: instance.entityId,
                instanceId,
                step: instance.currentStep,
                decision: 'Approved',
            } as any);
        }

        return updated;
    }

    // ── Reject ───────────────────────────────────────────────────────────────
    async reject(
        instanceId: string,
        approverId: string,
        tenantId: string,
        comment: string
    ): Promise<ApprovalInstance> {
        const instance = await this.instanceRepo.findById(instanceId, tenantId);
        if (!instance) throw new Error(`Approval instance not found: ${instanceId}`);
        if (instance.overallStatus !== 'Pending') throw new Error('Approval is not pending');

        const stepResult: StepResult = {
            stepNumber: instance.currentStep,
            approverId,
            status: 'Rejected',
            comment,
            timestamp: now(),
            delegatedFrom: null,
        };

        const updated = await this.instanceRepo.update(instanceId, tenantId, {
            overallStatus: 'Rejected',
            stepResults: [...instance.stepResults, stepResult],
            comments: [...instance.comments, {
                userId: approverId, comment, timestamp: now(), action: 'Reject' as const,
            }],
            isLocked: false,
            updatedAt: now(),
        });

        logger.info(`[ApprovalEngine] REJECTED: ${instance.objectApiName}/${instance.entityId}`, { tenantId });

        if (this.eventBus) {
            await this.eventBus.publish({
                eventId: generateId(),
                eventType: 'ApprovalCompleted',
                tenantId,
                timestamp: now(),
                userId: approverId,
                entityType: instance.objectApiName,
                entityId: instance.entityId,
                instanceId,
                decision: 'Rejected',
            } as any);
        }

        return updated;
    }

    // ── Recall ───────────────────────────────────────────────────────────────
    async recall(instanceId: string, userId: string, tenantId: string): Promise<ApprovalInstance> {
        const instance = await this.instanceRepo.findById(instanceId, tenantId);
        if (!instance) throw new Error(`Approval instance not found: ${instanceId}`);
        if (instance.overallStatus !== 'Pending') throw new Error('Cannot recall');
        if (instance.submittedBy !== userId) throw new Error('Only submitter can recall');

        return this.instanceRepo.update(instanceId, tenantId, {
            overallStatus: 'Recalled',
            isLocked: false,
            comments: [...instance.comments, {
                userId, comment: 'Recalled by submitter', timestamp: now(), action: 'Recall' as const,
            }],
            updatedAt: now(),
        });
    }

    // ── Queries ──────────────────────────────────────────────────────────────
    async getPendingApprovals(approverId: string, tenantId: string): Promise<ApprovalInstance[]> {
        return this.instanceRepo.findPendingByApprover(approverId, tenantId);
    }

    async getEntityApprovals(entityId: string, tenantId: string): Promise<ApprovalInstance[]> {
        return this.instanceRepo.findByEntity(entityId, tenantId);
    }

    async findAllInstances(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<ApprovalInstance>> {
        return this.instanceRepo.findAll(tenantId, query);
    }

    // ── Process CRUD ─────────────────────────────────────────────────────────
    async createProcess(dto: Partial<ApprovalProcess> & { tenantId: string }, userId: string): Promise<ApprovalProcess> {
        return this.processRepo.create({
            ...dto,
            id: generateId(),
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });
    }

    async updateProcess(id: string, tenantId: string, dto: Partial<ApprovalProcess>): Promise<ApprovalProcess> {
        return this.processRepo.update(id, tenantId, dto);
    }

    async listProcesses(tenantId: string): Promise<PaginatedResult<ApprovalProcess>> {
        return this.processRepo.findAll(tenantId);
    }
}
