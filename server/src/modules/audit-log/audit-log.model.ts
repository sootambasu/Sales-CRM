import { BaseEntity, AuditAction } from '../../shared/types/common';

export interface AuditLog extends BaseEntity {
    entityType: string;
    entityId: string;
    action: AuditAction;
    changes: Record<string, { before: unknown; after: unknown }>;
    performedBy: string;
    performedAt: string;
    ipAddress: string;
}
