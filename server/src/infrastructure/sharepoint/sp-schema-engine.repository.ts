// ─── SharePoint Schema Engine Repositories ────────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import {
    ObjectDefinition, FieldDefinition, PicklistDefinition,
    RelationshipDefinition, ValidationRule,
} from '../../platform/schema-engine/models/schema.models';
import {
    IObjectDefinitionRepository, IFieldDefinitionRepository,
    IPicklistRepository, IRelationshipRepository, IValidationRuleRepository,
} from '../../platform/schema-engine/schema-engine.repository';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

// ── Object Definition ────────────────────────────────────────────────────────
export class SPObjectDefinitionRepository
    extends BaseSharePointRepository<ObjectDefinition>
    implements IObjectDefinitionRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.ObjectDefinitions); }

    async findByApiName(apiName: string, tenantId: string): Promise<ObjectDefinition | null> {
        const filter = `${toSPField('apiName')} eq '${apiName}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 1);
        return items.length > 0 ? fromSharePointItem<ObjectDefinition>(items[0]) : null;
    }

    async findActive(tenantId: string): Promise<ObjectDefinition[]> {
        const filter = `${toSPField('isActive')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ObjectDefinition>(i));
    }

    async findSystem(tenantId: string): Promise<ObjectDefinition[]> {
        const filter = `${toSPField('isSystem')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ObjectDefinition>(i));
    }
}

// ── Field Definition ─────────────────────────────────────────────────────────
export class SPFieldDefinitionRepository
    extends BaseSharePointRepository<FieldDefinition>
    implements IFieldDefinitionRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.FieldDefinitions); }

    async findByObject(objectApiName: string, tenantId: string): Promise<FieldDefinition[]> {
        return this.findByField('objectApiName', objectApiName, tenantId);
    }

    async findByApiName(objectApiName: string, fieldApiName: string, tenantId: string): Promise<FieldDefinition | null> {
        const filter = `${toSPField('objectApiName')} eq '${objectApiName}' and ${toSPField('apiName')} eq '${fieldApiName}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 1);
        return items.length > 0 ? fromSharePointItem<FieldDefinition>(items[0]) : null;
    }
}

// ── Picklist ─────────────────────────────────────────────────────────────────
export class SPPicklistRepository
    extends BaseSharePointRepository<PicklistDefinition>
    implements IPicklistRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Picklists); }

    async findByApiName(apiName: string, tenantId: string): Promise<PicklistDefinition | null> {
        const filter = `${toSPField('apiName')} eq '${apiName}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 1);
        return items.length > 0 ? fromSharePointItem<PicklistDefinition>(items[0]) : null;
    }

    async findGlobal(tenantId: string): Promise<PicklistDefinition[]> {
        const filter = `${toSPField('isGlobal')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<PicklistDefinition>(i));
    }
}

// ── Relationship ─────────────────────────────────────────────────────────────
export class SPRelationshipRepository
    extends BaseSharePointRepository<RelationshipDefinition>
    implements IRelationshipRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Relationships); }

    async findByObject(objectApiName: string, tenantId: string): Promise<RelationshipDefinition[]> {
        const filter = `(${toSPField('parentObjectApiName')} eq '${objectApiName}' or ${toSPField('childObjectApiName')} eq '${objectApiName}') and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<RelationshipDefinition>(i));
    }

    async findByParent(parentObjectApiName: string, tenantId: string): Promise<RelationshipDefinition[]> {
        return this.findByField('parentObjectApiName', parentObjectApiName, tenantId);
    }

    async findByChild(childObjectApiName: string, tenantId: string): Promise<RelationshipDefinition[]> {
        return this.findByField('childObjectApiName', childObjectApiName, tenantId);
    }
}

// ── Validation Rule ──────────────────────────────────────────────────────────
export class SPValidationRuleRepository
    extends BaseSharePointRepository<ValidationRule>
    implements IValidationRuleRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.ValidationRules); }

    async findByObject(objectApiName: string, tenantId: string): Promise<ValidationRule[]> {
        return this.findByField('objectApiName', objectApiName, tenantId);
    }

    async findActive(objectApiName: string, tenantId: string): Promise<ValidationRule[]> {
        const filter = `${toSPField('objectApiName')} eq '${objectApiName}' and ${toSPField('isActive')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ValidationRule>(i));
    }
}
