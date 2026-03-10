// ─── SharePoint Report Engine Repositories ────────────────────────────────────

import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { ReportDefinition, DashboardDefinition, ReportFolder } from '../../platform/report-engine/models/report.models';
import { IReportRepository, IDashboardRepository, IReportFolderRepository } from '../../platform/report-engine/report-engine.repository';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPReportRepository
    extends BaseSharePointRepository<ReportDefinition> implements IReportRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.PlatformReports); }
    async findByFolder(folderId: string | null, tenantId: string): Promise<ReportDefinition[]> {
        const filter = folderId
            ? `${toSPField('folderId')} eq '${folderId}' and ${tenantFilter(tenantId)}`
            : `${toSPField('folderId')} eq null and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ReportDefinition>(i));
    }
    async findPublic(tenantId: string): Promise<ReportDefinition[]> {
        const filter = `${toSPField('isPublic')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ReportDefinition>(i));
    }
    async findByObject(objectApiName: string, tenantId: string): Promise<ReportDefinition[]> {
        return this.findByField('objectApiName', objectApiName, tenantId);
    }
}

export class SPDashboardRepository
    extends BaseSharePointRepository<DashboardDefinition> implements IDashboardRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.PlatformDashboards); }
    async findPublic(tenantId: string): Promise<DashboardDefinition[]> {
        const filter = `${toSPField('isPublic')} eq true and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<DashboardDefinition>(i));
    }
}

export class SPReportFolderRepository
    extends BaseSharePointRepository<ReportFolder> implements IReportFolderRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.ReportFolders); }
    async findByParent(parentFolderId: string | null, tenantId: string): Promise<ReportFolder[]> {
        const filter = parentFolderId
            ? `${toSPField('parentFolderId')} eq '${parentFolderId}' and ${tenantFilter(tenantId)}`
            : `${toSPField('parentFolderId')} eq null and ${tenantFilter(tenantId)}`;
        const items = await this.client.getListItems(this.listName, filter);
        return items.map(i => fromSharePointItem<ReportFolder>(i));
    }
}
