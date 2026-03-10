// ─── Report Engine Models ─────────────────────────────────────────────────────

import { BaseEntity } from '../../../shared/types/common';
import { ConditionGroup } from '../../schema-engine/models/schema.models';

export type ReportType = 'Tabular' | 'Summary' | 'Matrix' | 'JoinedReport';
export type ChartType = 'Bar' | 'StackedBar' | 'Line' | 'Area' | 'Pie' | 'Donut'
    | 'Funnel' | 'Scatter' | 'Gauge' | 'Heatmap' | 'KPI';
export type AggregateFunction = 'SUM' | 'COUNT' | 'AVG' | 'MIN' | 'MAX' | 'COUNT_DISTINCT';

// ── Report Definition ────────────────────────────────────────────────────────
export interface ReportDefinition extends BaseEntity {
    name: string;
    description: string;
    objectApiName: string;
    reportType: ReportType;
    columns: ReportColumn[];
    filters: ConditionGroup;
    groupBy: GroupBySpec[];
    sortBy: SortSpec[];
    limit: number | null;
    folderId: string | null;
    isPublic: boolean;
    chartConfig: ChartConfig | null;
}

export interface ReportColumn {
    fieldApiName: string;
    label: string;
    aggregate: AggregateFunction | null;
    format: string | null;      // 'currency', 'percent', 'date', etc.
    width: number | null;
    sortOrder: number;
}

export interface GroupBySpec {
    fieldApiName: string;
    dateGrouping: 'Day' | 'Week' | 'Month' | 'Quarter' | 'Year' | null;
    sortOrder: number;
}

export interface SortSpec {
    fieldApiName: string;
    direction: 'asc' | 'desc';
}

export interface ChartConfig {
    chartType: ChartType;
    xAxis: string;
    yAxis: string;
    seriesField: string | null;
    colorScheme: string;
    showLegend: boolean;
    showDataLabels: boolean;
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export interface DashboardDefinition extends BaseEntity {
    name: string;
    description: string;
    layout: DashboardLayout;
    widgets: DashboardWidget[];
    isPublic: boolean;
    refreshInterval: number | null;  // seconds
    folderId: string | null;
}

export type DashboardLayout = 'Grid' | 'Freeform';

export interface DashboardWidget {
    id: string;
    type: 'Report' | 'Chart' | 'Metric' | 'Table' | 'Custom';
    reportId: string | null;
    title: string;
    position: { x: number; y: number; w: number; h: number };
    config: WidgetConfig;
}

export interface WidgetConfig {
    reportId?: string;
    chartConfig?: ChartConfig;
    metricConfig?: MetricConfig;
    customComponent?: string;
    refreshOverride?: number;
}

export interface MetricConfig {
    objectApiName: string;
    aggregateField: string;
    aggregate: AggregateFunction;
    filters: ConditionGroup;
    comparisonType: 'PreviousPeriod' | 'PreviousYear' | 'Fixed' | null;
    comparisonValue: number | null;
    format: 'number' | 'currency' | 'percent';
    thresholds: { warning: number; critical: number } | null;
}

// ── Report Folder ────────────────────────────────────────────────────────────
export interface ReportFolder extends BaseEntity {
    name: string;
    parentFolderId: string | null;
    isPublic: boolean;
}

// ── Execution Result ─────────────────────────────────────────────────────────
export interface ReportResult {
    columns: { key: string; label: string; format: string | null }[];
    rows: Record<string, unknown>[];
    totals: Record<string, number>;
    groupedData: GroupedRow[] | null;
    rowCount: number;
    executionTimeMs: number;
}

export interface GroupedRow {
    groupKey: string;
    groupValue: unknown;
    rows: Record<string, unknown>[];
    subtotals: Record<string, number>;
    children: GroupedRow[] | null;
}
