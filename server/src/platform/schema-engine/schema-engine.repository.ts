// ─── Schema Engine Repository ─────────────────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import {
    ObjectDefinition, FieldDefinition, PicklistDefinition,
    RelationshipDefinition, ValidationRule,
} from './models/schema.models';

export interface IObjectDefinitionRepository extends IRepository<ObjectDefinition> {
    findByApiName(apiName: string, tenantId: string): Promise<ObjectDefinition | null>;
    findActive(tenantId: string): Promise<ObjectDefinition[]>;
    findSystem(tenantId: string): Promise<ObjectDefinition[]>;
}

export interface IFieldDefinitionRepository extends IRepository<FieldDefinition> {
    findByObject(objectApiName: string, tenantId: string): Promise<FieldDefinition[]>;
    findByApiName(objectApiName: string, fieldApiName: string, tenantId: string): Promise<FieldDefinition | null>;
}

export interface IPicklistRepository extends IRepository<PicklistDefinition> {
    findByApiName(apiName: string, tenantId: string): Promise<PicklistDefinition | null>;
    findGlobal(tenantId: string): Promise<PicklistDefinition[]>;
}

export interface IRelationshipRepository extends IRepository<RelationshipDefinition> {
    findByObject(objectApiName: string, tenantId: string): Promise<RelationshipDefinition[]>;
    findByParent(parentObjectApiName: string, tenantId: string): Promise<RelationshipDefinition[]>;
    findByChild(childObjectApiName: string, tenantId: string): Promise<RelationshipDefinition[]>;
}

export interface IValidationRuleRepository extends IRepository<ValidationRule> {
    findByObject(objectApiName: string, tenantId: string): Promise<ValidationRule[]>;
    findActive(objectApiName: string, tenantId: string): Promise<ValidationRule[]>;
}
