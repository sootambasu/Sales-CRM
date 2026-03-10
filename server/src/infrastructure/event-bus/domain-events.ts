// ─── Domain Event Types ───────────────────────────────────────────────────────
// Typed event catalog for the enterprise event bus.
// Every service publishes domain events; platform engines subscribe.
// ──────────────────────────────────────────────────────────────────────────────

// ── Base ──────────────────────────────────────────────────────────────────────
export interface DomainEvent {
    eventId: string;
    eventType: string;
    tenantId: string;
    timestamp: string;
    userId: string;
    entityType: string;
    entityId: string;
    metadata?: Record<string, unknown>;
}

// ── Record Lifecycle Events ──────────────────────────────────────────────────
export interface RecordCreatedEvent extends DomainEvent {
    eventType: 'RecordCreated';
    newRecord: Record<string, unknown>;
}

export interface RecordUpdatedEvent extends DomainEvent {
    eventType: 'RecordUpdated';
    previousRecord: Record<string, unknown>;
    newRecord: Record<string, unknown>;
    changedFields: string[];
}

export interface RecordDeletedEvent extends DomainEvent {
    eventType: 'RecordDeleted';
    deletedRecord: Record<string, unknown>;
}

// ── Opportunity-Specific ─────────────────────────────────────────────────────
export interface StageChangedEvent extends DomainEvent {
    eventType: 'StageChanged';
    fromStage: string;
    toStage: string;
    amount: number;
    probability: number;
}

// ── Pipeline Events ──────────────────────────────────────────────────────────
export interface PipelineOpportunityCreatedEvent extends DomainEvent {
    eventType: 'PipelineOpportunityCreated';
    activityId: string;
    opportunityId: string;
}

export interface PipelineOrderCreatedEvent extends DomainEvent {
    eventType: 'PipelineOrderCreated';
    opportunityId: string;
    orderId: string;
    orderNumber: string;
    totalAmount: number;
}

// ── Approval Events ──────────────────────────────────────────────────────────
export interface ApprovalSubmittedEvent extends DomainEvent {
    eventType: 'ApprovalSubmitted';
    approvalProcessId: string;
    approvalInstanceId: string;
}

export interface ApprovalCompletedEvent extends DomainEvent {
    eventType: 'ApprovalCompleted';
    approvalInstanceId: string;
    result: 'Approved' | 'Rejected';
}

// ── Bulk Operation Events ────────────────────────────────────────────────────
export interface BulkOperationCompletedEvent extends DomainEvent {
    eventType: 'BulkOperationCompleted';
    operationId: string;
    status: string;
    totalRecords: number;
    successCount: number;
    failureCount: number;
}

// ── Union Type ───────────────────────────────────────────────────────────────
export type AllDomainEvents =
    | RecordCreatedEvent
    | RecordUpdatedEvent
    | RecordDeletedEvent
    | StageChangedEvent
    | PipelineOpportunityCreatedEvent
    | PipelineOrderCreatedEvent
    | ApprovalSubmittedEvent
    | ApprovalCompletedEvent
    | BulkOperationCompletedEvent;

export type DomainEventType = AllDomainEvents['eventType'];
