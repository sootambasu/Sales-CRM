// ─── SharePoint Territory Repositories ────────────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import {
    Territory, TerritoryAssignment, AccountTerritoryAssignment, TerritoryAssignmentRule,
} from '../../platform/territory/models/territory.models';
import {
    ITerritoryRepository, ITerritoryAssignmentRepository,
    IAccountTerritoryRepository, ITerritoryRuleRepository,
} from '../../platform/territory/territory.repository';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPTerritoryRepository
    extends BaseSharePointRepository<Territory> implements ITerritoryRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Territories); }
    async findByCode(code: string, tenantId: string): Promise<Territory | null> {
        const filter = `${toSPField('code')} eq '${code}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 1);
        return items.length > 0 ? fromSharePointItem<Territory>(items[0]) : null;
    }
    async findByParent(parentTerritoryId: string | null, tenantId: string): Promise<Territory[]> {
        const filter = parentTerritoryId
            ? `${toSPField('parentTerritoryId')} eq '${parentTerritoryId}' and ${tenantFilter(tenantId)}`
            : `${toSPField('parentTerritoryId')} eq null and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<Territory>(i));
    }
    async findActive(tenantId: string): Promise<Territory[]> {
        const filter = `${toSPField('isActive')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<Territory>(i));
    }
}

export class SPTerritoryAssignmentRepository
    extends BaseSharePointRepository<TerritoryAssignment> implements ITerritoryAssignmentRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.TerritoryAssignments); }
    async findByTerritory(territoryId: string, tenantId: string): Promise<TerritoryAssignment[]> {
        return this.findByField('territoryId', territoryId, tenantId);
    }
    async findByUser(userId: string, tenantId: string): Promise<TerritoryAssignment[]> {
        return this.findByField('userId', userId, tenantId);
    }
}

export class SPAccountTerritoryRepository
    extends BaseSharePointRepository<AccountTerritoryAssignment> implements IAccountTerritoryRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.AccountTerritories); }
    async findByAccount(accountId: string, tenantId: string): Promise<AccountTerritoryAssignment[]> {
        return this.findByField('accountId', accountId, tenantId);
    }
    async findByTerritory(territoryId: string, tenantId: string): Promise<AccountTerritoryAssignment[]> {
        return this.findByField('territoryId', territoryId, tenantId);
    }
}

export class SPTerritoryRuleRepository
    extends BaseSharePointRepository<TerritoryAssignmentRule> implements ITerritoryRuleRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.TerritoryRules); }
    async findActive(tenantId: string): Promise<TerritoryAssignmentRule[]> {
        const filter = `${toSPField('isActive')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<TerritoryAssignmentRule>(i));
    }
}
