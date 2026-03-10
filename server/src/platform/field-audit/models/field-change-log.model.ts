// ─── Field Change Log Model ───────────────────────────────────────────────────
// Tracks individual field-level changes for audit trail.
// Each row = one field changed in one record during one transaction.
// ──────────────────────────────────────────────────────────────────────────────

import { BaseEntity } from '../../../shared/types/common';

export type ChangeSource = 'User' | 'Workflow' | 'BulkOp' | 'System' | 'API' | 'Pipeline';

export interface FieldChangeLog extends BaseEntity {
    entityType: string;
    entityId: string;
    fieldName: string;
    fieldLabel: string;
    oldValue: string | null;        // JSON-serialized
    newValue: string | null;        // JSON-serialized
    changedBy: string;
    changedAt: string;
    changeSource: ChangeSource;
    transactionId: string;          // groups changes from same operation
}
