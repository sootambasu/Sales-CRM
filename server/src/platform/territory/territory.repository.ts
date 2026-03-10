// ─── Territory Repository ─────────────────────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import { Territory, TerritoryAssignment, AccountTerritoryAssignment, TerritoryAssignmentRule } from './models/territory.models';

export interface ITerritoryRepository extends IRepository<Territory> {
    findByCode(code: string, tenantId: string): Promise<Territory | null>;
    findByParent(parentTerritoryId: string | null, tenantId: string): Promise<Territory[]>;
    findActive(tenantId: string): Promise<Territory[]>;
}

export interface ITerritoryAssignmentRepository extends IRepository<TerritoryAssignment> {
    findByTerritory(territoryId: string, tenantId: string): Promise<TerritoryAssignment[]>;
    findByUser(userId: string, tenantId: string): Promise<TerritoryAssignment[]>;
}

export interface IAccountTerritoryRepository extends IRepository<AccountTerritoryAssignment> {
    findByAccount(accountId: string, tenantId: string): Promise<AccountTerritoryAssignment[]>;
    findByTerritory(territoryId: string, tenantId: string): Promise<AccountTerritoryAssignment[]>;
}

export interface ITerritoryRuleRepository extends IRepository<TerritoryAssignmentRule> {
    findActive(tenantId: string): Promise<TerritoryAssignmentRule[]>;
}
