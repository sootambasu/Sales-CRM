// ─── Field Security Repository ────────────────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import { FieldPermission } from './models/field-permission.model';
import { UserRole } from '../../shared/types/common';

export interface IFieldPermissionRepository extends IRepository<FieldPermission> {
    findByObject(objectApiName: string, tenantId: string): Promise<FieldPermission[]>;
    findByObjectAndRole(objectApiName: string, role: UserRole, tenantId: string): Promise<FieldPermission[]>;
    findByField(objectApiName: string, fieldApiName: string, tenantId: string): Promise<FieldPermission[]>;
    upsert(permission: Partial<FieldPermission> & { tenantId: string }): Promise<FieldPermission>;
}
