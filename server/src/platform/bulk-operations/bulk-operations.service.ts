// ─── Bulk Operations Service ──────────────────────────────────────────────────
// Processes bulk insert / update / delete / upsert with batching,
// progress tracking, and per-record error isolation.
// ──────────────────────────────────────────────────────────────────────────────

import {
    BulkJob, BulkRequest, BulkRecordResult, BulkJobStatus,
} from './models/bulk.models';
import { IBulkJobRepository } from './bulk-operations.repository';
import { IEventBus } from '../../infrastructure/event-bus/event-bus';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import logger from '../../shared/utils/logger';

export class BulkOperationsService {
    constructor(
        private readonly jobRepo: IBulkJobRepository,
        private readonly eventBus?: IEventBus
    ) { }

    async submitJob(request: BulkRequest, tenantId: string, userId: string): Promise<BulkJob> {
        const job: Partial<BulkJob> & { tenantId: string } = {
            tenantId,
            id: generateId(),
            objectApiName: request.objectApiName,
            operationType: request.operationType,
            status: 'Queued',
            totalRecords: request.records.length,
            processedRecords: 0,
            successCount: 0,
            failureCount: 0,
            startedAt: null,
            completedAt: null,
            errorSummary: null,
            batchSize: request.batchSize || 200,
            concurrency: request.concurrency || 1,
            results: [],
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        };

        const created = await this.jobRepo.create(job);
        logger.info(`[BulkOps] Job created: ${created.id}`, {
            objectApiName: request.objectApiName,
            operationType: request.operationType,
            totalRecords: request.records.length,
        });

        // Process async (non-blocking)
        this.processJobAsync(created, request, tenantId, userId).catch(err => {
            logger.error(`[BulkOps] Job ${created.id} failed`, { error: (err as Error).message });
        });

        return created;
    }

    private async processJobAsync(
        job: BulkJob,
        request: BulkRequest,
        tenantId: string,
        userId: string
    ): Promise<void> {
        await this.jobRepo.update(job.id, tenantId, { status: 'Processing', startedAt: now() });

        const results: BulkRecordResult[] = [];
        let successCount = 0;
        let failureCount = 0;

        // Process in batches
        for (let i = 0; i < request.records.length; i += job.batchSize) {
            const batch = request.records.slice(i, i + job.batchSize);

            for (let j = 0; j < batch.length; j++) {
                const recordIndex = i + j;
                try {
                    // Simulate processing each record
                    await this.processRecord(request, batch[j], tenantId, userId);
                    results.push({
                        recordIndex,
                        recordId: (batch[j].id as string) || generateId(),
                        status: 'Success',
                        errorMessage: null,
                    });
                    successCount++;
                } catch (err) {
                    results.push({
                        recordIndex,
                        recordId: (batch[j].id as string) || null,
                        status: 'Failed',
                        errorMessage: (err as Error).message,
                    });
                    failureCount++;
                }
            }

            // Update progress
            await this.jobRepo.update(job.id, tenantId, {
                processedRecords: i + batch.length,
                successCount,
                failureCount,
                results,
                updatedAt: now(),
            });
        }

        // Finalize
        const finalStatus: BulkJobStatus = failureCount === 0
            ? 'Completed'
            : successCount === 0
                ? 'Failed'
                : 'PartialSuccess';

        await this.jobRepo.update(job.id, tenantId, {
            status: finalStatus,
            completedAt: now(),
            processedRecords: request.records.length,
            successCount,
            failureCount,
            results,
            errorSummary: failureCount > 0
                ? `${failureCount} of ${request.records.length} records failed`
                : null,
            updatedAt: now(),
        });

        // Emit completion event
        if (this.eventBus) {
            await this.eventBus.publish({
                eventId: generateId(),
                eventType: 'BulkOperationCompleted',
                tenantId,
                timestamp: now(),
                userId,
                entityType: request.objectApiName,
                entityId: job.id,
                jobId: job.id,
                operationType: request.operationType,
                totalRecords: request.records.length,
                successCount,
                failureCount,
            } as any);
        }

        logger.info(`[BulkOps] Job ${job.id} ${finalStatus}`, {
            total: request.records.length, successCount, failureCount,
        });
    }

    private async processRecord(
        request: BulkRequest,
        record: Record<string, unknown>,
        tenantId: string,
        userId: string
    ): Promise<void> {
        // In production, this would dispatch to the appropriate service
        // based on request.objectApiName and request.operationType.
        // For now, this serves as the processing stub.
        logger.debug(`[BulkOps] Processing ${request.operationType} on ${request.objectApiName}`, {
            recordId: record.id,
        });
    }

    // ── Queries ──────────────────────────────────────────────────────────────
    async getJob(jobId: string, tenantId: string): Promise<BulkJob | null> {
        return this.jobRepo.findById(jobId, tenantId);
    }

    async getRecentJobs(tenantId: string, limit?: number): Promise<BulkJob[]> {
        return this.jobRepo.findRecent(tenantId, limit);
    }

    async abortJob(jobId: string, tenantId: string): Promise<BulkJob> {
        return this.jobRepo.update(jobId, tenantId, {
            status: 'Aborted', completedAt: now(), updatedAt: now(),
        });
    }
}
