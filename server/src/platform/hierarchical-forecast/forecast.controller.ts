// ─── Hierarchical Forecasting Controller ──────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { HierarchicalForecastService } from './forecast.service';

export class HierarchicalForecastController {
    constructor(private readonly service: HierarchicalForecastService) { }

    createDefinition = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createDefinition({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    listDefinitions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listDefinitions(req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    createEntry = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createEntry({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    getEntriesByPeriod = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getEntriesByPeriod(
                req.params.forecastDefId, req.params.periodKey, req.tenantId!
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    adjustForecast = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.adjustForecast(
                req.params.entryId, req.tenantId!, req.body.amount, req.body.reason, req.user?.id || 'system'
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getAdjustmentHistory = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getAdjustmentHistory(req.params.entryId, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getHierarchicalRollup = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getHierarchicalRollup(
                req.params.forecastDefId, req.params.periodKey, req.tenantId!
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getPeriodSummary = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getPeriodSummary(
                req.params.forecastDefId, req.params.periodKey, req.tenantId!
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };
}
