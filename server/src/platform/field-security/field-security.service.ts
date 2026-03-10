// ─── Field Security Service ───────────────────────────────────────────────────

import { FieldPermission } from './models/field-permission.model';
import { IFieldPermissionRepository } from './field-security.repository';
import { UserRole } from '../../shared/types/common';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import logger from '../../shared/utils/logger';

// Runtime permission map: field → { canRead, canWrite, isHidden }
export type FieldPermissionMap = Map<string, { canRead: boolean; canWrite: boolean; isHidden: boolean }>;

const DEFAULT_TTL_MS = 2 * 60 * 1000; // 2 minutes

interface CacheEntry {
    data: FieldPermissionMap;
    expiresAt: number;
}

export class FieldSecurityService {
    private cache = new Map<string, CacheEntry>();

    constructor(
        private readonly permissionRepo: IFieldPermissionRepository
    ) { }

    async getPermissions(
        objectApiName: string,
        role: UserRole,
        tenantId: string
    ): Promise<FieldPermissionMap> {
        const cacheKey = `fls:${tenantId}:${objectApiName}:${role}`;
        const cached = this.cache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }

        const permissions = await this.permissionRepo.findByObjectAndRole(objectApiName, role, tenantId);
        const map: FieldPermissionMap = new Map();

        for (const perm of permissions) {
            map.set(perm.fieldApiName, {
                canRead: perm.canRead,
                canWrite: perm.canWrite,
                isHidden: perm.isHidden,
            });
        }

        this.cache.set(cacheKey, { data: map, expiresAt: Date.now() + DEFAULT_TTL_MS });
        return map;
    }

    async setPermission(dto: Partial<FieldPermission> & { tenantId: string }, userId: string): Promise<FieldPermission> {
        const result = await this.permissionRepo.upsert({
            ...dto,
            id: dto.id || generateId(),
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });
        // Invalidate cache for this object+role
        this.invalidate(dto.tenantId, dto.objectApiName);
        logger.info(`[FLS] Permission set: ${dto.objectApiName}.${dto.fieldApiName} role=${dto.role}`, { tenantId: dto.tenantId });
        return result;
    }

    async listPermissions(objectApiName: string, tenantId: string): Promise<FieldPermission[]> {
        return this.permissionRepo.findByObject(objectApiName, tenantId);
    }

    async listFieldPermissions(objectApiName: string, fieldApiName: string, tenantId: string): Promise<FieldPermission[]> {
        return this.permissionRepo.findByField(objectApiName, fieldApiName, tenantId);
    }

    stripRestrictedFields<T extends Record<string, unknown>>(
        data: T | T[],
        permissions: FieldPermissionMap
    ): T | T[] {
        const strip = (record: T): T => {
            const result = { ...record };
            for (const [field, perm] of permissions) {
                if (perm.isHidden || !perm.canRead) {
                    delete result[field];
                }
            }
            return result;
        };
        return Array.isArray(data) ? data.map(strip) : strip(data);
    }

    getWriteViolations(
        fields: string[],
        permissions: FieldPermissionMap
    ): string[] {
        return fields.filter(field => {
            const perm = permissions.get(field);
            return perm && !perm.canWrite;
        });
    }

    invalidate(tenantId: string, objectApiName?: string): void {
        for (const key of this.cache.keys()) {
            if (key.startsWith(`fls:${tenantId}:${objectApiName || ''}`)) {
                this.cache.delete(key);
            }
        }
    }
}
