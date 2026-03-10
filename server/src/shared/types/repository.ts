import { PaginatedResult, QueryOptions } from './pagination';

// ─── Generic Repository Interface ─────────────────────────────────────────────
// Every domain repository extends this. SharePoint and future PostgreSQL
// implementations both satisfy this contract.
// ───────────────────────────────────────────────────────────────────────────────

export interface IRepository<T> {
    findById(id: string, tenantId: string): Promise<T | null>;
    findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<T>>;
    create(entity: Partial<T> & { tenantId: string }): Promise<T>;
    update(id: string, tenantId: string, partial: Partial<T>): Promise<T>;
    softDelete(id: string, tenantId: string): Promise<void>;
    count(tenantId: string, filters?: Record<string, unknown>): Promise<number>;
}
