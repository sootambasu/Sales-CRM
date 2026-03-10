// ─── SharePoint Field Security Repository ─────────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IFieldPermissionRepository } from '../../platform/field-security/field-security.repository';
import { FieldPermission } from '../../platform/field-security/models/field-permission.model';
import { UserRole } from '../../shared/types/common';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPFieldPermissionRepository
    extends BaseSharePointRepository<FieldPermission>
    implements IFieldPermissionRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.FieldPermissions); }

    async findByObject(objectApiName: string, tenantId: string): Promise<FieldPermission[]> {
        return this.findByField('objectApiName', objectApiName, tenantId);
    }

    async findByObjectAndRole(objectApiName: string, role: UserRole, tenantId: string): Promise<FieldPermission[]> {
        const filter = `${toSPField('objectApiName')} eq '${objectApiName}' and ${toSPField('role')} eq '${role}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<FieldPermission>(i));
    }

    async findByField(objectApiName: string, fieldApiName: string, tenantId: string): Promise<FieldPermission[]> {
        const filter = `${toSPField('objectApiName')} eq '${objectApiName}' and ${toSPField('fieldApiName')} eq '${fieldApiName}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<FieldPermission>(i));
    }

    async upsert(permission: Partial<FieldPermission> & { tenantId: string }): Promise<FieldPermission> {
        // Try to find existing
        if (permission.objectApiName && permission.fieldApiName && permission.role) {
            const filter = `${toSPField('objectApiName')} eq '${permission.objectApiName}' and ${toSPField('fieldApiName')} eq '${permission.fieldApiName}' and ${toSPField('role')} eq '${permission.role}' and ${tenantFilter(permission.tenantId)}`;
            const items = await this.client.getListItems(this.listName, filter, undefined, 1);
            if (items.length > 0) {
                const existing = fromSharePointItem<FieldPermission>(items[0]);
                return this.update(existing.id, permission.tenantId, permission);
            }
        }
        return this.create(permission);
    }
}
