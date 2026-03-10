// ─── Report Engine Repository ─────────────────────────────────────────────────

import { IRepository } from '../../shared/types/repository';
import { ReportDefinition, DashboardDefinition, ReportFolder } from './models/report.models';

export interface IReportRepository extends IRepository<ReportDefinition> {
    findByFolder(folderId: string | null, tenantId: string): Promise<ReportDefinition[]>;
    findPublic(tenantId: string): Promise<ReportDefinition[]>;
    findByObject(objectApiName: string, tenantId: string): Promise<ReportDefinition[]>;
}

export interface IDashboardRepository extends IRepository<DashboardDefinition> {
    findPublic(tenantId: string): Promise<DashboardDefinition[]>;
}

export interface IReportFolderRepository extends IRepository<ReportFolder> {
    findByParent(parentFolderId: string | null, tenantId: string): Promise<ReportFolder[]>;
}
