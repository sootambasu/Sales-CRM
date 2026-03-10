import { IRepository } from '../../shared/types/repository';
import { AuditLog } from './audit-log.model';
import { AuditAction } from '../../shared/types/common';

export interface IAuditLogRepository extends IRepository<AuditLog> {
    findByEntity(entityType: string, entityId: string, tenantId: string): Promise<AuditLog[]>;
    findByAction(action: AuditAction, tenantId: string): Promise<AuditLog[]>;
    findByPerformer(userId: string, tenantId: string): Promise<AuditLog[]>;
}
