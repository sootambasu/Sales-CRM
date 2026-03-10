// ─── Schema Engine Models ─────────────────────────────────────────────────────
// Dynamic metadata system: custom objects, fields, picklists, relationships,
// validation rules — configurable per-tenant.
// ──────────────────────────────────────────────────────────────────────────────

import { BaseEntity } from '../../../shared/types/common';

// ── Field Type Enum ──────────────────────────────────────────────────────────
export type FieldType =
    | 'Text' | 'LongText' | 'Number' | 'Currency' | 'Percent'
    | 'Date' | 'DateTime' | 'Boolean' | 'Email' | 'Phone' | 'Url'
    | 'Picklist' | 'MultiPicklist' | 'Lookup' | 'MasterDetail'
    | 'Formula' | 'AutoNumber' | 'RollupSummary';

// ── Object Definition ────────────────────────────────────────────────────────
export interface ObjectDefinition extends BaseEntity {
    apiName: string;                // e.g. 'CustomProject__c'
    label: string;                  // e.g. 'Custom Project'
    pluralLabel: string;
    description: string;
    isSystem: boolean;              // true for Account, Opportunity, etc.
    isActive: boolean;
    icon: string;                   // MUI icon name
    spListName: string;             // SharePoint list backing this object
    allowDelete: boolean;
    allowBulkOps: boolean;
    auditEnabled: boolean;
}

// ── Field Definition ─────────────────────────────────────────────────────────
export interface FieldDefinition extends BaseEntity {
    objectApiName: string;          // FK → ObjectDefinition.apiName
    apiName: string;                // e.g. 'Priority__c'
    label: string;
    fieldType: FieldType;
    isRequired: boolean;
    isUnique: boolean;
    isIndexed: boolean;
    defaultValue: string | null;
    maxLength: number | null;       // Text fields
    precision: number | null;       // Number fields
    scale: number | null;
    picklistId: string | null;      // FK → PicklistDefinition
    lookupObjectApiName: string | null;  // For Lookup/MasterDetail
    formulaExpression: string | null;    // For Formula fields
    rollupFunction: string | null;       // SUM, COUNT, MIN, MAX
    rollupFilterCriteria: string | null;
    spColumnName: string;           // SharePoint internal column name
    sortOrder: number;
    isSystem: boolean;
    helpText: string;
}

// ── Picklist Definition ──────────────────────────────────────────────────────
export interface PicklistValue {
    value: string;
    label: string;
    isDefault: boolean;
    isActive: boolean;
    sortOrder: number;
    color: string | null;           // for UI chips
}

export interface PicklistDefinition extends BaseEntity {
    apiName: string;
    label: string;
    isGlobal: boolean;              // shared across objects
    values: PicklistValue[];
}

// ── Relationship Definition ──────────────────────────────────────────────────
export interface RelationshipDefinition extends BaseEntity {
    parentObjectApiName: string;
    childObjectApiName: string;
    relationshipType: 'Lookup' | 'MasterDetail';
    fieldApiName: string;           // the FK field on the child
    cascadeDelete: boolean;
    label: string;
}

// ── Validation Rule ──────────────────────────────────────────────────────────
export type ConditionOperator = 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte'
    | 'contains' | 'notContains' | 'startsWith' | 'in' | 'notIn'
    | 'isNull' | 'isNotNull' | 'changed' | 'changedTo' | 'changedFrom';

export interface ConditionNode {
    field: string;
    operator: ConditionOperator;
    value: unknown;
    valueType: 'literal' | 'field' | 'formula';
}

export interface ConditionGroup {
    logic: 'AND' | 'OR';
    conditions: (ConditionNode | ConditionGroup)[];
}

export interface ValidationRule extends BaseEntity {
    objectApiName: string;
    name: string;
    description: string;
    isActive: boolean;
    errorCondition: ConditionGroup;
    errorMessage: string;
    errorField: string | null;       // field to highlight in UI
}

// ── Resolved Schema (runtime) ────────────────────────────────────────────────
export interface ResolvedObjectSchema {
    object: ObjectDefinition;
    fields: Map<string, FieldDefinition>;
    relationships: RelationshipDefinition[];
    validationRules: ValidationRule[];
    fieldsBySpColumn: Map<string, FieldDefinition>;
}
