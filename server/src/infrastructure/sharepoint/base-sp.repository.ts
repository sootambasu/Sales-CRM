// ─── Base SharePoint Repository ───────────────────────────────────────────────
// Provides common CRUD operations against a SharePoint list.
// All entity-specific repositories extend this base class.
// ──────────────────────────────────────────────────────────────────────────────

import { ISharePointClient, SPListItem } from './sharepoint.client';
import { toSharePointItem, fromSharePointItem, tenantFilter, toSPField } from './sharepoint.mapper';
import { PaginatedResult, QueryOptions, createPaginatedResult, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from '../../shared/types/pagination';
import { BaseEntity } from '../../shared/types/common';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';

export abstract class BaseSharePointRepository<T extends BaseEntity> {
    constructor(
        protected readonly client: ISharePointClient,
        protected readonly listName: string
    ) { }

    async findById(id: string, tenantId: string): Promise<T | null> {
        const filter = `${toSPField('id')} eq '${id}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 1);
        if (items.length === 0) return null;
        return fromSharePointItem<T>(items[0]);
    }

    async findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<T>> {
        const pageSize = Math.min(query?.pageSize || DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
        const page = query?.page || 1;

        let filter = tenantFilter(tenantId);

        // Apply additional filters
        if (query?.filters) {
            for (const [key, value] of Object.entries(query.filters)) {
                filter += ` and ${toSPField(key)} eq '${value}'`;
            }
        }

        const orderBy = query?.sortBy
            ? `${toSPField(query.sortBy)} ${query.sortDirection || 'asc'}`
            : `${toSPField('createdAt')} desc`;

        // Get total count
        const total = await this.client.getListItemCount(this.listName, filter);

        // Get items (SharePoint doesn't support skip, so we fetch and slice)
        const allItems = await this.client.getListItems(this.listName, filter, undefined, page * pageSize, orderBy);
        const startIndex = (page - 1) * pageSize;
        const pageItems = allItems.slice(startIndex, startIndex + pageSize);

        const data = pageItems.map(item => fromSharePointItem<T>(item));

        // Apply search filter in-memory if provided
        let filteredData = data;
        if (query?.search) {
            const searchLower = query.search.toLowerCase();
            filteredData = data.filter(item => {
                return Object.values(item as Record<string, unknown>).some(
                    val => typeof val === 'string' && val.toLowerCase().includes(searchLower)
                );
            });
        }

        return createPaginatedResult(filteredData, total, page, pageSize);
    }

    async create(entity: Partial<T> & { tenantId: string }): Promise<T> {
        const timestamp = now();
        const fullEntity = {
            ...entity,
            id: (entity as any).id || generateId(),
            createdAt: (entity as any).createdAt || timestamp,
            updatedAt: (entity as any).updatedAt || timestamp,
            isDeleted: false,
        };

        const spItem = toSharePointItem(fullEntity as Record<string, unknown>);
        const created = await this.client.createListItem(this.listName, spItem);
        return fromSharePointItem<T>(created);
    }

    async update(id: string, tenantId: string, partial: Partial<T>): Promise<T> {
        const spId = await this.findSPInternalId(id, tenantId);
        if (spId === null) throw new Error(`Item not found: ${id}`);

        const updates = { ...partial, updatedAt: now() };
        const spItem = toSharePointItem(updates as Record<string, unknown>);
        const updated = await this.client.updateListItem(this.listName, spId, spItem);

        // Return full item
        return (await this.findById(id, tenantId))!;
    }

    async softDelete(id: string, tenantId: string): Promise<void> {
        const spId = await this.findSPInternalId(id, tenantId);
        if (spId === null) throw new Error(`Item not found: ${id}`);

        await this.client.updateListItem(this.listName, spId, {
            [toSPField('isDeleted')]: true,
            [toSPField('updatedAt')]: now(),
        });
    }

    async count(tenantId: string, filters?: Record<string, unknown>): Promise<number> {
        let filter = tenantFilter(tenantId);
        if (filters) {
            for (const [key, value] of Object.entries(filters)) {
                filter += ` and ${toSPField(key)} eq '${value}'`;
            }
        }
        return this.client.getListItemCount(this.listName, filter);
    }

    protected async findSPInternalId(domainId: string, tenantId: string): Promise<number | null> {
        const filter = `${toSPField('id')} eq '${domainId}' and ${toSPField('tenantId')} eq '${tenantId}'`;
        const items = await this.client.getListItems(this.listName, filter, undefined, 1);
        if (items.length === 0) return null;
        return items[0].Id as number;
    }

    protected async findByField(field: string, value: string, tenantId: string): Promise<T[]> {
        const filter = `${toSPField(field)} eq '${value}' and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(item => fromSharePointItem<T>(item));
    }
}
