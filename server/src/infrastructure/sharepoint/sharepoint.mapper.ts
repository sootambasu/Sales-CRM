// ─── SharePoint Field Mapper ──────────────────────────────────────────────────
// Maps domain objects ↔ SharePoint list item fields.
// All SharePoint columns are prefixed with Q360_ for namespacing.
// ──────────────────────────────────────────────────────────────────────────────

import { sharepointConfig } from '../../config/sharepoint.config';

const SP_PREFIX = sharepointConfig.listPrefix;

// Convert domain field name to SharePoint column name
export function toSPField(field: string): string {
    return `${SP_PREFIX}${field.charAt(0).toUpperCase()}${field.slice(1)}`;
}

// Convert SharePoint column name to domain field name
export function fromSPField(spField: string): string {
    if (!spField.startsWith(SP_PREFIX)) return spField;
    const field = spField.slice(SP_PREFIX.length);
    return field.charAt(0).toLowerCase() + field.slice(1);
}

// Map a domain entity to SharePoint fields
export function toSharePointItem<T extends Record<string, unknown>>(entity: T): Record<string, unknown> {
    const spItem: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(entity)) {
        spItem[toSPField(key)] = value === null || value === undefined ? null :
            typeof value === 'object' ? JSON.stringify(value) : value;
    }
    return spItem;
}

// Map a SharePoint item back to domain entity
export function fromSharePointItem<T>(spItem: Record<string, unknown>): T {
    const entity: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(spItem)) {
        if (key === 'Id' || key === 'odata.type' || key === 'odata.id' || key === 'odata.editLink') continue;
        const domainKey = fromSPField(key);
        entity[domainKey] = value;
    }
    // Parse JSON strings back to objects for known JSON fields
    for (const jsonField of ['settings', 'changes', 'stageDistribution', 'ownerDistribution']) {
        if (typeof entity[jsonField] === 'string') {
            try { entity[jsonField] = JSON.parse(entity[jsonField] as string); } catch { /* keep as string */ }
        }
    }
    return entity as T;
}

// Build a basic OData filter for tenant isolation + not deleted
export function tenantFilter(tenantId: string, additionalFilters?: string): string {
    let filter = `${toSPField('tenantId')} eq '${tenantId}' and ${toSPField('isDeleted')} eq false`;
    if (additionalFilters) {
        filter += ` and ${additionalFilters}`;
    }
    return filter;
}

// Get the SharePoint internal ID for an item by its domain GUID
export async function findSPIdByDomainId(
    getItems: (filter: string) => Promise<Record<string, unknown>[]>,
    tenantId: string,
    domainId: string
): Promise<number | null> {
    const items = await getItems(
        `${toSPField('id')} eq '${domainId}' and ${toSPField('tenantId')} eq '${tenantId}'`
    );
    if (items.length === 0) return null;
    return items[0].Id as number;
}
