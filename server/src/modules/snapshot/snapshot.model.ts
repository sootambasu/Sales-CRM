import { BaseEntity } from '../../shared/types/common';

export interface ForecastSnapshot extends BaseEntity {
    snapshotDate: string;
    period: string;
    ownerId: string | null;
    totalPipeline: number;
    weightedPipeline: number;
    commitValue: number;
    bestCaseValue: number;
    wonValue: number;
    stageDistribution: Record<string, { count: number; value: number }>;
    ownerDistribution: Record<string, { count: number; value: number }>;
}
