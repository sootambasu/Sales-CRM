// ─── Territory Management Models ──────────────────────────────────────────────

import { BaseEntity } from '../../../shared/types/common';

export interface Territory extends BaseEntity {
    name: string;
    code: string;
    description: string;
    parentTerritoryId: string | null;  // hierarchy
    managerId: string;
    isActive: boolean;
    region: string;
    country: string;
    assignmentRuleId: string | null;
}

export interface TerritoryAssignment extends BaseEntity {
    territoryId: string;
    userId: string;
    role: 'Owner' | 'Member' | 'Viewer';
    startDate: string;
    endDate: string | null;
    isActive: boolean;
}

export interface AccountTerritoryAssignment extends BaseEntity {
    accountId: string;
    territoryId: string;
    assignmentType: 'Manual' | 'Rule' | 'Inherited';
    isPrimary: boolean;
}

// ── Assignment Rule ──────────────────────────────────────────────────────────
export interface TerritoryAssignmentRule extends BaseEntity {
    name: string;
    isActive: boolean;
    objectApiName: string;
    criteria: TerritoryRuleCriteria[];
    targetTerritoryId: string;
    executionOrder: number;
}

export interface TerritoryRuleCriteria {
    field: string;
    operator: 'eq' | 'neq' | 'contains' | 'in' | 'gte' | 'lte';
    value: unknown;
}

// ── Hierarchy Node (for tree resolution) ─────────────────────────────────────
export interface TerritoryNode {
    territory: Territory;
    children: TerritoryNode[];
    members: TerritoryAssignment[];
    accountCount: number;
}
