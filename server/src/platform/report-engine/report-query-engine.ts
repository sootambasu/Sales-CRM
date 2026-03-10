// ─── Report Query Engine ──────────────────────────────────────────────────────
// Translates a ReportDefinition + filter conditions into a data query
// against the current data layer (SharePoint or SQL).
// ──────────────────────────────────────────────────────────────────────────────

import {
    ReportDefinition, ReportResult, GroupedRow, AggregateFunction,
} from './models/report.models';
import { DynamicValidator } from '../schema-engine/dynamic-validator';
import logger from '../../shared/utils/logger';

export class ReportQueryEngine {
    private validator = new DynamicValidator();

    async execute(report: ReportDefinition, rawData: Record<string, unknown>[]): Promise<ReportResult> {
        const startTime = Date.now();

        // 1. Filter
        const filtered = rawData.filter(row =>
            report.filters.conditions.length === 0 ||
            this.validator.evaluateGroup(report.filters, row)
        );

        // 2. Sort
        const sorted = this.sortData(filtered, report.sortBy);

        // 3. Limit
        const limited = report.limit ? sorted.slice(0, report.limit) : sorted;

        // 4. Compute aggregates / totals
        const totals = this.computeTotals(limited, report.columns);

        // 5. Group if needed
        const groupedData = report.groupBy.length > 0
            ? this.groupData(limited, report.groupBy, report.columns)
            : null;

        // 6. Project columns
        const rows = limited.map(row => {
            const projected: Record<string, unknown> = {};
            for (const col of report.columns) {
                projected[col.fieldApiName] = row[col.fieldApiName];
            }
            return projected;
        });

        const result: ReportResult = {
            columns: report.columns.map(c => ({
                key: c.fieldApiName,
                label: c.label,
                format: c.format,
            })),
            rows,
            totals,
            groupedData,
            rowCount: rows.length,
            executionTimeMs: Date.now() - startTime,
        };

        logger.debug(`[ReportEngine] Executed "${report.name}" in ${result.executionTimeMs}ms`, {
            rowCount: result.rowCount,
        });

        return result;
    }

    private sortData(data: Record<string, unknown>[], sorts: ReportDefinition['sortBy']): Record<string, unknown>[] {
        if (sorts.length === 0) return data;
        return [...data].sort((a, b) => {
            for (const sort of sorts) {
                const aVal = a[sort.fieldApiName] as any;
                const bVal = b[sort.fieldApiName] as any;
                if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
                if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }

    private computeTotals(data: Record<string, unknown>[], columns: ReportDefinition['columns']): Record<string, number> {
        const totals: Record<string, number> = {};
        for (const col of columns) {
            if (!col.aggregate) continue;
            totals[col.fieldApiName] = this.aggregate(data, col.fieldApiName, col.aggregate);
        }
        return totals;
    }

    private groupData(
        data: Record<string, unknown>[],
        groupBy: ReportDefinition['groupBy'],
        columns: ReportDefinition['columns']
    ): GroupedRow[] {
        if (groupBy.length === 0) return [];

        const firstGroup = groupBy[0];
        const remainingGroups = groupBy.slice(1);

        const groups = new Map<string, Record<string, unknown>[]>();
        for (const row of data) {
            const key = String(row[firstGroup.fieldApiName] ?? 'null');
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key)!.push(row);
        }

        return Array.from(groups.entries()).map(([key, rows]) => ({
            groupKey: firstGroup.fieldApiName,
            groupValue: key,
            rows,
            subtotals: this.computeTotals(rows, columns),
            children: remainingGroups.length > 0
                ? this.groupData(rows, remainingGroups, columns)
                : null,
        }));
    }

    aggregate(data: Record<string, unknown>[], field: string, fn: AggregateFunction): number {
        const values = data.map(r => Number(r[field])).filter(v => !isNaN(v));
        switch (fn) {
            case 'SUM': return values.reduce((a, b) => a + b, 0);
            case 'COUNT': return data.length;
            case 'AVG': return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
            case 'MIN': return values.length > 0 ? Math.min(...values) : 0;
            case 'MAX': return values.length > 0 ? Math.max(...values) : 0;
            case 'COUNT_DISTINCT': return new Set(data.map(r => r[field])).size;
            default: return 0;
        }
    }
}
