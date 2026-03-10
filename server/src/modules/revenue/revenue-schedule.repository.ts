import { IRepository } from '../../shared/types/repository';
import { RevenueSchedule } from './revenue-schedule.model';

export interface IRevenueScheduleRepository extends IRepository<RevenueSchedule> {
    findByOpportunityId(opportunityId: string, tenantId: string): Promise<RevenueSchedule[]>;
    findByOrderId(orderId: string, tenantId: string): Promise<RevenueSchedule[]>;
}
