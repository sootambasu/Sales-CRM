// ─── Field Audit Interceptor ──────────────────────────────────────────────────
// Subscribes to RecordUpdated events on the event bus.
// Computes field-level diffs and batch-inserts change logs.
// ──────────────────────────────────────────────────────────────────────────────

import { IEventHandler } from '../../infrastructure/event-bus/event-bus';
import { RecordUpdatedEvent, RecordCreatedEvent, DomainEvent } from '../../infrastructure/event-bus/domain-events';
import { IFieldAuditRepository } from './field-audit.repository';
import { FieldChangeLog, ChangeSource } from './models/field-change-log.model';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import logger from '../../shared/utils/logger';

// Fields to exclude from audit (system-managed)
const EXCLUDED_FIELDS = new Set([
    'id', 'tenantId', 'createdAt', 'updatedAt', 'createdBy', 'isDeleted',
    'spId', // SharePoint internal
]);

// User-friendly labels for well-known fields
const FIELD_LABELS: Record<string, string> = {
    name: 'Name', stage: 'Stage', amount: 'Amount', probability: 'Probability',
    expectedCloseDate: 'Expected Close Date', actualCloseDate: 'Actual Close Date',
    ownerId: 'Owner', accountId: 'Account', contactId: 'Contact',
    status: 'Status', type: 'Type', subject: 'Subject', riskLevel: 'Risk Level',
    riskScore: 'Risk Score', weightedValue: 'Weighted Value',
    forecastCategory: 'Forecast Category', stageRank: 'Stage Rank',
    stageEntryDate: 'Stage Entry Date', lastActivityDate: 'Last Activity Date',
    isStagnant: 'Stagnant', isOverdue: 'Overdue', source: 'Source',
    lostReason: 'Lost Reason', notes: 'Notes', email: 'Email',
    phone: 'Phone', industry: 'Industry', website: 'Website',
    orderNumber: 'Order Number', totalAmount: 'Total Amount',
    orderDate: 'Order Date', dueDate: 'Due Date', description: 'Description',
};

export class FieldAuditInterceptor implements IEventHandler<DomainEvent> {
    constructor(
        private readonly fieldAuditRepo: IFieldAuditRepository
    ) { }

    async handle(event: DomainEvent): Promise<void> {
        if (event.eventType === 'RecordUpdated') {
            await this.handleUpdate(event as RecordUpdatedEvent);
        } else if (event.eventType === 'RecordCreated') {
            await this.handleCreate(event as RecordCreatedEvent);
        }
    }

    private async handleUpdate(event: RecordUpdatedEvent): Promise<void> {
        const transactionId = generateId();
        const changes: Partial<FieldChangeLog>[] = [];

        for (const fieldName of event.changedFields) {
            if (EXCLUDED_FIELDS.has(fieldName)) continue;

            const oldValue = event.previousRecord[fieldName];
            const newValue = event.newRecord[fieldName];

            // Skip if values are actually the same after serialization
            if (JSON.stringify(oldValue) === JSON.stringify(newValue)) continue;

            changes.push({
                id: generateId(),
                tenantId: event.tenantId,
                entityType: event.entityType,
                entityId: event.entityId,
                fieldName,
                fieldLabel: FIELD_LABELS[fieldName] || fieldName,
                oldValue: oldValue != null ? JSON.stringify(oldValue) : null,
                newValue: newValue != null ? JSON.stringify(newValue) : null,
                changedBy: event.userId,
                changedAt: event.timestamp,
                changeSource: this.resolveSource(event),
                transactionId,
                createdBy: event.userId,
                createdAt: now(),
                updatedAt: now(),
                isDeleted: false,
            });
        }

        if (changes.length > 0) {
            await this.fieldAuditRepo.createBatch(changes);
            logger.debug(`[FieldAudit] Tracked ${changes.length} field changes`, {
                entityType: event.entityType,
                entityId: event.entityId,
                transactionId,
                fields: changes.map(c => c.fieldName),
            });
        }
    }

    private async handleCreate(event: RecordCreatedEvent): Promise<void> {
        const transactionId = generateId();
        const changes: Partial<FieldChangeLog>[] = [];

        for (const [fieldName, newValue] of Object.entries(event.newRecord)) {
            if (EXCLUDED_FIELDS.has(fieldName)) continue;
            if (newValue == null || newValue === '' || newValue === false) continue;

            changes.push({
                id: generateId(),
                tenantId: event.tenantId,
                entityType: event.entityType,
                entityId: event.entityId,
                fieldName,
                fieldLabel: FIELD_LABELS[fieldName] || fieldName,
                oldValue: null,
                newValue: JSON.stringify(newValue),
                changedBy: event.userId,
                changedAt: event.timestamp,
                changeSource: this.resolveSource(event),
                transactionId,
                createdBy: event.userId,
                createdAt: now(),
                updatedAt: now(),
                isDeleted: false,
            });
        }

        if (changes.length > 0) {
            await this.fieldAuditRepo.createBatch(changes);
            logger.debug(`[FieldAudit] Tracked ${changes.length} fields on create`, {
                entityType: event.entityType,
                entityId: event.entityId,
                transactionId,
            });
        }
    }

    private resolveSource(event: DomainEvent): ChangeSource {
        if (event.metadata?.source) return event.metadata.source as ChangeSource;
        if (event.metadata?.isPipeline) return 'Pipeline';
        return 'User';
    }
}
