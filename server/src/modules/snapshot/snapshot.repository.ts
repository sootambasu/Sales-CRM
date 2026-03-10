import { IRepository } from '../../shared/types/repository';
import { ForecastSnapshot } from './snapshot.model';

export interface IForecastSnapshotRepository extends IRepository<ForecastSnapshot> {
    findByPeriod(period: string, tenantId: string): Promise<ForecastSnapshot[]>;
    findLatest(tenantId: string, limit?: number): Promise<ForecastSnapshot[]>;
}
