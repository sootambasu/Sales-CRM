// ─── Report Engine Controller ─────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { ReportEngineService } from './report-engine.service';

export class ReportEngineController {
    constructor(private readonly service: ReportEngineService) { }

    createReport = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createReport({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    updateReport = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.updateReport(req.params.id, req.tenantId!, req.body);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getReport = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getReport(req.params.id, req.tenantId!);
            if (!data) return res.status(404).json({ success: false, error: 'Not found' });
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    listReports = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listReports(req.tenantId!);
            res.json({ success: true, ...data });
        } catch (err) { next(err); }
    };

    runReport = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.runReport(req.params.id, req.tenantId!, req.body.data || []);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    createDashboard = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createDashboard({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    updateDashboard = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.updateDashboard(req.params.id, req.tenantId!, req.body);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getDashboard = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getDashboard(req.params.id, req.tenantId!);
            if (!data) return res.status(404).json({ success: false, error: 'Not found' });
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    listDashboards = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listDashboards(req.tenantId!);
            res.json({ success: true, ...data });
        } catch (err) { next(err); }
    };

    createFolder = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createFolder({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    listFolders = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listFolders(req.tenantId!);
            res.json({ success: true, ...data });
        } catch (err) { next(err); }
    };
}
