// ─── Hierarchical Forecasting Repository ──────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import { ForecastDefinition, ForecastEntry, ForecastAdjustment } from './models/forecast.models';

export interface IForecastDefinitionRepository extends IRepository<ForecastDefinition> {
    findActive(tenantId: string): Promise<ForecastDefinition[]>;
}

export interface IForecastEntryRepository extends IRepository<ForecastEntry> {
    findByPeriod(forecastDefinitionId: string, periodKey: string, tenantId: string): Promise<ForecastEntry[]>;
    findByOwner(ownerId: string, tenantId: string): Promise<ForecastEntry[]>;
    findByDefinitionAndOwner(forecastDefinitionId: string, ownerId: string, tenantId: string): Promise<ForecastEntry[]>;
}

export interface IForecastAdjustmentRepository extends IRepository<ForecastAdjustment> {
    findByEntry(forecastEntryId: string, tenantId: string): Promise<ForecastAdjustment[]>;
}
