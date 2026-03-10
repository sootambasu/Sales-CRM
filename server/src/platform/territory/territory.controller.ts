// ─── Territory Controller ─────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { TerritoryService } from './territory.service';

export class TerritoryController {
    constructor(private readonly service: TerritoryService) { }

    create = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.create({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    update = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.update(req.params.id, req.tenantId!, req.body);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    findAll = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.findAll(req.tenantId!);
            res.json({ success: true, ...data });
        } catch (err) { next(err); }
    };

    getHierarchy = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getHierarchy(req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    assignUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.assignUser({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    getUserTerritories = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getUserTerritories(req.params.userId, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    assignAccount = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.assignAccount({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    getAccountTerritories = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getAccountTerritories(req.params.accountId, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    runAssignmentRules = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.runAssignmentRules(req.body.record, req.tenantId!, req.user?.id || 'system');
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    createRule = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createRule({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    listRules = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listRules(req.tenantId!);
            res.json({ success: true, ...data });
        } catch (err) { next(err); }
    };
}
