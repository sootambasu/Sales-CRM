// ─── Field Audit Repository ───────────────────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import { FieldChangeLog } from './models/field-change-log.model';

export interface IFieldAuditRepository extends IRepository<FieldChangeLog> {
    findByEntity(entityType: string, entityId: string, tenantId: string): Promise<FieldChangeLog[]>;
    findByField(entityType: string, fieldName: string, tenantId: string): Promise<FieldChangeLog[]>;
    findByTransaction(transactionId: string, tenantId: string): Promise<FieldChangeLog[]>;
    findByUser(userId: string, tenantId: string, limit?: number): Promise<FieldChangeLog[]>;
    createBatch(logs: Partial<FieldChangeLog>[]): Promise<void>;
    purgeOlderThan(tenantId: string, days: number): Promise<number>;
}
