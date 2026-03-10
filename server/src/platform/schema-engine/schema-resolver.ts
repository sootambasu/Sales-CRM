// ─── Schema Resolver ──────────────────────────────────────────────────────────
// Runtime schema resolution with tenant-scoped caching.
// Resolves a full object schema (fields, relationships, validation rules)
// and caches the result for fast access.
// ──────────────────────────────────────────────────────────────────────────────

import {
    ObjectDefinition, FieldDefinition, RelationshipDefinition,
    ValidationRule, ResolvedObjectSchema,
} from './models/schema.models';
import {
    IObjectDefinitionRepository, IFieldDefinitionRepository,
    IRelationshipRepository, IValidationRuleRepository,
} from './schema-engine.repository';
import logger from '../../shared/utils/logger';

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
    data: T;
    expiresAt: number;
}

export class SchemaResolver {
    private cache = new Map<string, CacheEntry<ResolvedObjectSchema>>();
    private objectListCache = new Map<string, CacheEntry<ObjectDefinition[]>>();

    constructor(
        private readonly objectRepo: IObjectDefinitionRepository,
        private readonly fieldRepo: IFieldDefinitionRepository,
        private readonly relationshipRepo: IRelationshipRepository,
        private readonly validationRuleRepo: IValidationRuleRepository,
        private readonly ttlMs: number = DEFAULT_TTL_MS
    ) { }

    async resolveObject(tenantId: string, objectApiName: string): Promise<ResolvedObjectSchema> {
        const cacheKey = `schema:${tenantId}:${objectApiName}`;
        const cached = this.cache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }

        const [objectDef, fields, relationships, validationRules] = await Promise.all([
            this.objectRepo.findByApiName(objectApiName, tenantId),
            this.fieldRepo.findByObject(objectApiName, tenantId),
            this.relationshipRepo.findByObject(objectApiName, tenantId),
            this.validationRuleRepo.findActive(objectApiName, tenantId),
        ]);

        if (!objectDef) {
            throw new Error(`Object definition not found: ${objectApiName}`);
        }

        const resolved: ResolvedObjectSchema = {
            object: objectDef,
            fields: new Map(fields.map(f => [f.apiName, f])),
            relationships,
            validationRules,
            fieldsBySpColumn: new Map(fields.map(f => [f.spColumnName, f])),
        };

        this.cache.set(cacheKey, { data: resolved, expiresAt: Date.now() + this.ttlMs });
        logger.debug(`[SchemaResolver] Cached schema for ${objectApiName}`, { tenantId });
        return resolved;
    }

    async listObjects(tenantId: string): Promise<ObjectDefinition[]> {
        const cacheKey = `objects:${tenantId}`;
        const cached = this.objectListCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }

        const objects = await this.objectRepo.findActive(tenantId);
        this.objectListCache.set(cacheKey, { data: objects, expiresAt: Date.now() + this.ttlMs });
        return objects;
    }

    invalidate(tenantId: string, objectApiName?: string): void {
        if (objectApiName) {
            this.cache.delete(`schema:${tenantId}:${objectApiName}`);
        } else {
            // Invalidate all schemas for this tenant
            for (const key of this.cache.keys()) {
                if (key.startsWith(`schema:${tenantId}:`)) {
                    this.cache.delete(key);
                }
            }
        }
        this.objectListCache.delete(`objects:${tenantId}`);
        logger.debug(`[SchemaResolver] Cache invalidated`, { tenantId, objectApiName });
    }

    getCacheSize(): number {
        return this.cache.size;
    }
}
