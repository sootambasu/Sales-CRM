// ─── Schema Engine Service ────────────────────────────────────────────────────

import {
    ObjectDefinition, FieldDefinition, PicklistDefinition,
    RelationshipDefinition, ValidationRule, ResolvedObjectSchema,
} from './models/schema.models';
import {
    IObjectDefinitionRepository, IFieldDefinitionRepository,
    IPicklistRepository, IRelationshipRepository, IValidationRuleRepository,
} from './schema-engine.repository';
import { SchemaResolver } from './schema-resolver';
import { DynamicValidator, ValidationError } from './dynamic-validator';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import logger from '../../shared/utils/logger';

export class SchemaEngineService {
    private validator = new DynamicValidator();

    constructor(
        private readonly objectRepo: IObjectDefinitionRepository,
        private readonly fieldRepo: IFieldDefinitionRepository,
        private readonly picklistRepo: IPicklistRepository,
        private readonly relationshipRepo: IRelationshipRepository,
        private readonly validationRuleRepo: IValidationRuleRepository,
        private readonly schemaResolver: SchemaResolver
    ) { }

    // ── Object Definitions ───────────────────────────────────────────────────
    async listObjects(tenantId: string): Promise<ObjectDefinition[]> {
        return this.schemaResolver.listObjects(tenantId);
    }

    async getObject(apiName: string, tenantId: string): Promise<ObjectDefinition | null> {
        return this.objectRepo.findByApiName(apiName, tenantId);
    }

    async createObject(dto: Partial<ObjectDefinition> & { tenantId: string }, userId: string): Promise<ObjectDefinition> {
        const obj = await this.objectRepo.create({
            ...dto,
            id: generateId(),
            isSystem: false,
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });
        this.schemaResolver.invalidate(dto.tenantId);
        logger.info(`[SchemaEngine] Object created: ${obj.apiName}`, { tenantId: dto.tenantId });
        return obj;
    }

    async updateObject(apiName: string, tenantId: string, dto: Partial<ObjectDefinition>): Promise<ObjectDefinition> {
        const existing = await this.objectRepo.findByApiName(apiName, tenantId);
        if (!existing) throw new Error(`Object not found: ${apiName}`);
        const updated = await this.objectRepo.update(existing.id, tenantId, dto);
        this.schemaResolver.invalidate(tenantId, apiName);
        return updated;
    }

    // ── Field Definitions ────────────────────────────────────────────────────
    async listFields(objectApiName: string, tenantId: string): Promise<FieldDefinition[]> {
        return this.fieldRepo.findByObject(objectApiName, tenantId);
    }

    async createField(dto: Partial<FieldDefinition> & { tenantId: string }, userId: string): Promise<FieldDefinition> {
        const field = await this.fieldRepo.create({
            ...dto,
            id: generateId(),
            isSystem: false,
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });
        this.schemaResolver.invalidate(dto.tenantId, dto.objectApiName);
        logger.info(`[SchemaEngine] Field created: ${dto.objectApiName}.${field.apiName}`, { tenantId: dto.tenantId });
        return field;
    }

    async updateField(objectApiName: string, fieldApiName: string, tenantId: string, dto: Partial<FieldDefinition>): Promise<FieldDefinition> {
        const existing = await this.fieldRepo.findByApiName(objectApiName, fieldApiName, tenantId);
        if (!existing) throw new Error(`Field not found: ${objectApiName}.${fieldApiName}`);
        const updated = await this.fieldRepo.update(existing.id, tenantId, dto);
        this.schemaResolver.invalidate(tenantId, objectApiName);
        return updated;
    }

    // ── Picklists ────────────────────────────────────────────────────────────
    async listPicklists(tenantId: string): Promise<PaginatedResult<PicklistDefinition>> {
        return this.picklistRepo.findAll(tenantId);
    }

    async getPicklist(apiName: string, tenantId: string): Promise<PicklistDefinition | null> {
        return this.picklistRepo.findByApiName(apiName, tenantId);
    }

    async createPicklist(dto: Partial<PicklistDefinition> & { tenantId: string }, userId: string): Promise<PicklistDefinition> {
        return this.picklistRepo.create({
            ...dto,
            id: generateId(),
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });
    }

    async updatePicklist(apiName: string, tenantId: string, dto: Partial<PicklistDefinition>): Promise<PicklistDefinition> {
        const existing = await this.picklistRepo.findByApiName(apiName, tenantId);
        if (!existing) throw new Error(`Picklist not found: ${apiName}`);
        return this.picklistRepo.update(existing.id, tenantId, dto);
    }

    // ── Relationships ────────────────────────────────────────────────────────
    async listRelationships(objectApiName: string, tenantId: string): Promise<RelationshipDefinition[]> {
        return this.relationshipRepo.findByObject(objectApiName, tenantId);
    }

    async createRelationship(dto: Partial<RelationshipDefinition> & { tenantId: string }, userId: string): Promise<RelationshipDefinition> {
        const rel = await this.relationshipRepo.create({
            ...dto,
            id: generateId(),
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });
        this.schemaResolver.invalidate(dto.tenantId, dto.parentObjectApiName);
        this.schemaResolver.invalidate(dto.tenantId, dto.childObjectApiName);
        return rel;
    }

    // ── Validation Rules ─────────────────────────────────────────────────────
    async listValidationRules(objectApiName: string, tenantId: string): Promise<ValidationRule[]> {
        return this.validationRuleRepo.findByObject(objectApiName, tenantId);
    }

    async createValidationRule(dto: Partial<ValidationRule> & { tenantId: string }, userId: string): Promise<ValidationRule> {
        const rule = await this.validationRuleRepo.create({
            ...dto,
            id: generateId(),
            createdBy: userId,
            createdAt: now(),
            updatedAt: now(),
            isDeleted: false,
        });
        this.schemaResolver.invalidate(dto.tenantId, dto.objectApiName);
        return rule;
    }

    async updateValidationRule(id: string, tenantId: string, dto: Partial<ValidationRule>): Promise<ValidationRule> {
        const updated = await this.validationRuleRepo.update(id, tenantId, dto);
        if (dto.objectApiName) this.schemaResolver.invalidate(tenantId, dto.objectApiName);
        return updated;
    }

    // ── Schema Resolution ────────────────────────────────────────────────────
    async resolveSchema(objectApiName: string, tenantId: string): Promise<ResolvedObjectSchema> {
        return this.schemaResolver.resolveObject(tenantId, objectApiName);
    }

    // ── Validation ───────────────────────────────────────────────────────────
    async validateRecord(
        objectApiName: string,
        tenantId: string,
        record: Record<string, unknown>,
        previousRecord?: Record<string, unknown> | null
    ): Promise<ValidationError[]> {
        const schema = await this.schemaResolver.resolveObject(tenantId, objectApiName);
        return this.validator.validate(record, schema.validationRules, previousRecord);
    }
}
