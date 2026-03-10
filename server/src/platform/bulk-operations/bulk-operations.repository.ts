// ─── Bulk Operations Repository ───────────────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import { BulkJob } from './models/bulk.models';

export interface IBulkJobRepository extends IRepository<BulkJob> {
    findByStatus(status: string, tenantId: string): Promise<BulkJob[]>;
    findRecent(tenantId: string, limit?: number): Promise<BulkJob[]>;
}
