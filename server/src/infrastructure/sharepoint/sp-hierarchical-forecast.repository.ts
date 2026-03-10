// ─── SharePoint Forecast Repositories ─────────────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { ForecastDefinition, ForecastEntry, ForecastAdjustment } from '../../platform/hierarchical-forecast/models/forecast.models';
import { IForecastDefinitionRepository, IForecastEntryRepository, IForecastAdjustmentRepository } from '../../platform/hierarchical-forecast/forecast.repository';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPForecastDefinitionRepository
    extends BaseSharePointRepository<ForecastDefinition> implements IForecastDefinitionRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.PlatformForecastDefs); }
    async findActive(tenantId: string): Promise<ForecastDefinition[]> {
        const filter = `${toSPField('isActive')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ForecastDefinition>(i));
    }
}

export class SPForecastEntryRepository
    extends BaseSharePointRepository<ForecastEntry> implements IForecastEntryRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.PlatformForecastEntries); }

    async findByPeriod(forecastDefinitionId: string, periodKey: string, tenantId: string): Promise<ForecastEntry[]> {
        const filter = `${toSPField('forecastDefinitionId')} eq '${forecastDefinitionId}' and ${toSPField('periodKey')} eq '${periodKey}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ForecastEntry>(i));
    }

    async findByOwner(ownerId: string, tenantId: string): Promise<ForecastEntry[]> {
        return this.findByField('ownerId', ownerId, tenantId);
    }

    async findByDefinitionAndOwner(forecastDefinitionId: string, ownerId: string, tenantId: string): Promise<ForecastEntry[]> {
        const filter = `${toSPField('forecastDefinitionId')} eq '${forecastDefinitionId}' and ${toSPField('ownerId')} eq '${ownerId}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ForecastEntry>(i));
    }
}

export class SPForecastAdjustmentRepository
    extends BaseSharePointRepository<ForecastAdjustment> implements IForecastAdjustmentRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.PlatformForecastAdjustments); }

    async findByEntry(forecastEntryId: string, tenantId: string): Promise<ForecastAdjustment[]> {
        return this.findByField('forecastEntryId', forecastEntryId, tenantId);
    }
}
