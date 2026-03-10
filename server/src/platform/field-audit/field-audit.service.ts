// ─── Field Audit Service ──────────────────────────────────────────────────────

import { IFieldAuditRepository } from './field-audit.repository';
import { FieldChangeLog } from './models/field-change-log.model';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';

export class FieldAuditService {
    constructor(
        private readonly fieldAuditRepo: IFieldAuditRepository
    ) { }

    async findByEntity(
        entityType: string, entityId: string, tenantId: string
    ): Promise<FieldChangeLog[]> {
        return this.fieldAuditRepo.findByEntity(entityType, entityId, tenantId);
    }

    async findByField(
        entityType: string, fieldName: string, tenantId: string
    ): Promise<FieldChangeLog[]> {
        return this.fieldAuditRepo.findByField(entityType, fieldName, tenantId);
    }

    async findByTransaction(
        transactionId: string, tenantId: string
    ): Promise<FieldChangeLog[]> {
        return this.fieldAuditRepo.findByTransaction(transactionId, tenantId);
    }

    async findByUser(
        userId: string, tenantId: string, limit?: number
    ): Promise<FieldChangeLog[]> {
        return this.fieldAuditRepo.findByUser(userId, tenantId, limit);
    }

    async findAll(
        tenantId: string, query?: QueryOptions
    ): Promise<PaginatedResult<FieldChangeLog>> {
        return this.fieldAuditRepo.findAll(tenantId, query);
    }

    async purgeOlderThan(tenantId: string, days: number): Promise<number> {
        return this.fieldAuditRepo.purgeOlderThan(tenantId, days);
    }
}
