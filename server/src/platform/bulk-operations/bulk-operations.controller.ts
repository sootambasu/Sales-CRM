// ─── Bulk Operations Controller ───────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { BulkOperationsService } from './bulk-operations.service';

export class BulkOperationsController {
    constructor(private readonly service: BulkOperationsService) { }

    submit = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.submitJob(req.body, req.tenantId!, req.user?.id || 'system');
            res.status(202).json({ success: true, data });
        } catch (err) { next(err); }
    };

    getJob = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.getJob(req.params.jobId, req.tenantId!);
            if (!data) return res.status(404).json({ success: false, error: 'Job not found' });
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getRecent = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const limit = parseInt(req.query.limit as string) || 20;
            const data = await this.service.getRecentJobs(req.tenantId!, limit);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    abort = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.abortJob(req.params.jobId, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };
}
