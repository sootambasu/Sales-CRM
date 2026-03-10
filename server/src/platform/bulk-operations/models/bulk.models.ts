// ─── Bulk Operations Models ───────────────────────────────────────────────────

import { BaseEntity } from '../../../shared/types/common';

export type BulkOperationType = 'Insert' | 'Update' | 'Delete' | 'Upsert';
export type BulkJobStatus = 'Queued' | 'Processing' | 'Completed' | 'Failed' | 'PartialSuccess' | 'Aborted';

export interface BulkJob extends BaseEntity {
    objectApiName: string;
    operationType: BulkOperationType;
    status: BulkJobStatus;
    totalRecords: number;
    processedRecords: number;
    successCount: number;
    failureCount: number;
    startedAt: string | null;
    completedAt: string | null;
    errorSummary: string | null;
    batchSize: number;
    concurrency: number;
    results: BulkRecordResult[];
}

export interface BulkRecordResult {
    recordIndex: number;
    recordId: string | null;
    status: 'Success' | 'Failed';
    errorMessage: string | null;
}

// ── Request ──────────────────────────────────────────────────────────────────
export interface BulkRequest {
    objectApiName: string;
    operationType: BulkOperationType;
    records: Record<string, unknown>[];
    batchSize?: number;             // default 200
    concurrency?: number;           // default 1
    skipValidation?: boolean;
    skipWorkflows?: boolean;
}
