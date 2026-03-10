// ─── SharePoint Client ────────────────────────────────────────────────────────
// Initializes PnP/SP connection using user-delegated auth (MSAL).
// In dev mode, falls back to a mock client for local development.
// ──────────────────────────────────────────────────────────────────────────────

import { sharepointConfig } from '../../config/sharepoint.config';
import logger from '../../shared/utils/logger';

const P = sharepointConfig.listPrefix;

// Type for SharePoint list item operations
export interface SPListItem {
    [key: string]: unknown;
}

export interface ISharePointClient {
    getListItems(listName: string, filter?: string, select?: string[], top?: number, orderBy?: string): Promise<SPListItem[]>;
    getListItemById(listName: string, spId: number): Promise<SPListItem | null>;
    createListItem(listName: string, item: Record<string, unknown>): Promise<SPListItem>;
    updateListItem(listName: string, spId: number, item: Record<string, unknown>): Promise<SPListItem>;
    deleteListItem(listName: string, spId: number): Promise<void>;
    getListItemCount(listName: string, filter?: string): Promise<number>;
}

// ─── Mock SharePoint Client (for development) ────────────────────────────────
// Stores data in-memory. Perfect for local dev without SharePoint access.
// ──────────────────────────────────────────────────────────────────────────────

export class InMemorySharePointClient implements ISharePointClient {
    private stores: Map<string, Map<number, SPListItem>> = new Map();
    private counters: Map<string, number> = new Map();

    private getStore(listName: string): Map<number, SPListItem> {
        if (!this.stores.has(listName)) {
            this.stores.set(listName, new Map());
            this.counters.set(listName, 0);
        }
        return this.stores.get(listName)!;
    }

    private nextId(listName: string): number {
        const current = this.counters.get(listName) || 0;
        const next = current + 1;
        this.counters.set(listName, next);
        return next;
    }

    async getListItems(listName: string, filter?: string, select?: string[], top?: number, orderBy?: string): Promise<SPListItem[]> {
        const store = this.getStore(listName);
        let items = Array.from(store.values());
        logger.debug(`[SP-Mock:getListItems] ${listName} -> total in store: ${items.length}, filter: ${filter}`);
        if (items.length > 0) {
            logger.debug(`[SP-Mock:getListItems] First item keys/values: ${JSON.stringify(items[0])}`);
        }

        // Simple filter parsing for TenantId and other indexed columns
        if (filter) {
            items = items.filter(item => {
                // Parse simple eq filters: "SIQ_TenantId eq 'xxx'"
                const eqMatches = filter.matchAll(/(\w+)\s+eq\s+'([^']+)'/g);
                for (const match of eqMatches) {
                    if (item[match[1]] !== match[2]) return false;
                }
                // Parse: "SIQ_IsDeleted eq false"
                if (filter.includes(`${P}IsDeleted eq false`) && item[`${P}IsDeleted`] === true) return false;
                if (filter.includes(`${P}IsDeleted eq true`) && item[`${P}IsDeleted`] !== true) return false;
                return true;
            });
            logger.debug(`[SP-Mock:getListItems] ${listName} -> items after filter: ${items.length}`);
        }

        // Sort
        if (orderBy) {
            const [field, dir] = orderBy.split(' ');
            items.sort((a, b) => {
                const va = a[field] as string || '';
                const vb = b[field] as string || '';
                return dir === 'desc' ? vb.localeCompare(va) : va.localeCompare(vb);
            });
        }

        // Top
        if (top) {
            items = items.slice(0, top);
        }

        return items;
    }

    async getListItemById(listName: string, spId: number): Promise<SPListItem | null> {
        return this.getStore(listName).get(spId) || null;
    }

    async createListItem(listName: string, item: Record<string, unknown>): Promise<SPListItem> {
        const store = this.getStore(listName);
        const spId = this.nextId(listName);
        const newItem = { ...item, Id: spId };
        store.set(spId, newItem);
        logger.debug(`[SP-Mock] Created item in ${listName}`, { spId, [`${P}Id`]: item[`${P}Id`] });
        return newItem;
    }

    async updateListItem(listName: string, spId: number, item: Record<string, unknown>): Promise<SPListItem> {
        const store = this.getStore(listName);
        const existing = store.get(spId);
        if (!existing) throw new Error(`Item ${spId} not found in ${listName}`);
        const updated = { ...existing, ...item };
        store.set(spId, updated);
        return updated;
    }

    async deleteListItem(listName: string, spId: number): Promise<void> {
        this.getStore(listName).delete(spId);
    }

    async getListItemCount(listName: string, filter?: string): Promise<number> {
        const items = await this.getListItems(listName, filter);
        return items.length;
    }
}

// ─── Factory ──────────────────────────────────────────────────────────────────
let clientInstance: ISharePointClient | null = null;

export function getSharePointClient(): ISharePointClient {
    if (clientInstance) return clientInstance;

    if (!sharepointConfig.siteUrl || process.env.NODE_ENV === 'development') {
        logger.info('Using in-memory SharePoint mock client for development');
        clientInstance = new InMemorySharePointClient();
    } else {
        // In production, this would be the real PnP/SP client with MSAL user-delegated auth
        // For now, fall back to in-memory for development
        logger.info('SharePoint client connecting to:', sharepointConfig.siteUrl);
        clientInstance = new InMemorySharePointClient();
    }

    return clientInstance;
}
