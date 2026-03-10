import { SortDirection } from './common';

// ── Query Options ─────────────────────────────────────────────────────────────
export interface QueryOptions {
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortDirection?: SortDirection;
    filters?: Record<string, string | number | boolean>;
    search?: string;
}

// ── Paginated Result ──────────────────────────────────────────────────────────
export interface PaginatedResult<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
}

// ── Helper ────────────────────────────────────────────────────────────────────
export function createPaginatedResult<T>(
    data: T[],
    total: number,
    page: number,
    pageSize: number
): PaginatedResult<T> {
    const totalPages = Math.ceil(total / pageSize);
    return {
        data,
        total,
        page,
        pageSize,
        totalPages,
        hasNext: page < totalPages,
        hasPrevious: page > 1,
    };
}

export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;
