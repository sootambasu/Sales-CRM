// ─── Approval Engine Repository ───────────────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import { ApprovalProcess, ApprovalInstance } from './models/approval.models';

export interface IApprovalProcessRepository extends IRepository<ApprovalProcess> {
    findByObject(objectApiName: string, tenantId: string): Promise<ApprovalProcess[]>;
    findActiveByObject(objectApiName: string, tenantId: string): Promise<ApprovalProcess[]>;
}

export interface IApprovalInstanceRepository extends IRepository<ApprovalInstance> {
    findByEntity(entityId: string, tenantId: string): Promise<ApprovalInstance[]>;
    findPendingByApprover(approverId: string, tenantId: string): Promise<ApprovalInstance[]>;
    findByStatus(status: string, tenantId: string): Promise<ApprovalInstance[]>;
}
