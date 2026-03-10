// ─── Report Engine Service ────────────────────────────────────────────────────

import {
    ReportDefinition, DashboardDefinition, ReportFolder, ReportResult,
} from './models/report.models';
import { IReportRepository, IDashboardRepository, IReportFolderRepository } from './report-engine.repository';
import { ReportQueryEngine } from './report-query-engine';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import logger from '../../shared/utils/logger';

export class ReportEngineService {
    private queryEngine = new ReportQueryEngine();

    constructor(
        private readonly reportRepo: IReportRepository,
        private readonly dashboardRepo: IDashboardRepository,
        private readonly folderRepo: IReportFolderRepository
    ) { }

    // ── Reports ──────────────────────────────────────────────────────────────
    async createReport(dto: Partial<ReportDefinition> & { tenantId: string }, userId: string): Promise<ReportDefinition> {
        return this.reportRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async updateReport(id: string, tenantId: string, dto: Partial<ReportDefinition>): Promise<ReportDefinition> {
        return this.reportRepo.update(id, tenantId, dto);
    }

    async getReport(id: string, tenantId: string): Promise<ReportDefinition | null> {
        return this.reportRepo.findById(id, tenantId);
    }

    async listReports(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<ReportDefinition>> {
        return this.reportRepo.findAll(tenantId, query);
    }

    async listByObject(objectApiName: string, tenantId: string): Promise<ReportDefinition[]> {
        return this.reportRepo.findByObject(objectApiName, tenantId);
    }

    async runReport(reportId: string, tenantId: string, data: Record<string, unknown>[]): Promise<ReportResult> {
        const report = await this.reportRepo.findById(reportId, tenantId);
        if (!report) throw new Error(`Report not found: ${reportId}`);
        const result = await this.queryEngine.execute(report, data);
        logger.info(`[ReportEngine] Report "${report.name}" executed`, {
            rows: result.rowCount, timeMs: result.executionTimeMs,
        });
        return result;
    }

    // ── Dashboards ───────────────────────────────────────────────────────────
    async createDashboard(dto: Partial<DashboardDefinition> & { tenantId: string }, userId: string): Promise<DashboardDefinition> {
        return this.dashboardRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async updateDashboard(id: string, tenantId: string, dto: Partial<DashboardDefinition>): Promise<DashboardDefinition> {
        return this.dashboardRepo.update(id, tenantId, dto);
    }

    async getDashboard(id: string, tenantId: string): Promise<DashboardDefinition | null> {
        return this.dashboardRepo.findById(id, tenantId);
    }

    async listDashboards(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<DashboardDefinition>> {
        return this.dashboardRepo.findAll(tenantId, query);
    }

    // ── Folders ──────────────────────────────────────────────────────────────
    async createFolder(dto: Partial<ReportFolder> & { tenantId: string }, userId: string): Promise<ReportFolder> {
        return this.folderRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async listFolders(tenantId: string): Promise<PaginatedResult<ReportFolder>> {
        return this.folderRepo.findAll(tenantId);
    }
}
