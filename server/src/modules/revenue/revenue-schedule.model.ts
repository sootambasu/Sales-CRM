import { BaseEntity, RevenueType } from '../../shared/types/common';

export interface RevenueSchedule extends BaseEntity {
    opportunityId: string;
    orderId: string | null;
    scheduleDate: string;
    amount: number;
    type: RevenueType;
    isRecognized: boolean;
}
