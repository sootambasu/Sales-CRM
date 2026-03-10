// ─── Approval Engine Controller ───────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { ApprovalEngineService } from './approval-engine.service';

export class ApprovalEngineController {
    constructor(private readonly service: ApprovalEngineService) { }

    submit = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { objectApiName, entityId, record, comments } = req.body;
            const data = await this.service.submitForApproval(
                objectApiName, entityId, record, req.user?.id || 'system', req.tenantId!, comments
            );
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    approve = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.approve(
                req.params.instanceId, req.user?.id || 'system', req.tenantId!, req.body.comment
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    reject = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.reject(
                req.params.instanceId, req.user?.id || 'system', req.tenantId!, req.body.comment
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    recall = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.recall(
                req.params.instanceId, req.user?.id || 'system', req.tenantId!
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getPending = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getPendingApprovals(req.user?.id || '', req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getEntityApprovals = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getEntityApprovals(req.params.entityId, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    // Process CRUD
    createProcess = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.createProcess({ ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system');
            res.status(201).json({ success: true, data });
        } catch (err) { next(err); }
    };

    updateProcess = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.updateProcess(req.params.id, req.tenantId!, req.body);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    listProcesses = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listProcesses(req.tenantId!);
            res.json({ success: true, ...data });
        } catch (err) { next(err); }
    };
}
