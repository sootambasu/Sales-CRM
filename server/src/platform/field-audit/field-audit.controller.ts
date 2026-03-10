// ─── Field Audit Controller ───────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { FieldAuditService } from './field-audit.service';

export class FieldAuditController {
    constructor(private readonly service: FieldAuditService) { }

    findByEntity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { entityType, entityId } = req.params;
            const result = await this.service.findByEntity(entityType, entityId, req.tenantId!);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    };

    findByField = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { entityType, fieldName } = req.params;
            const result = await this.service.findByField(entityType, fieldName, req.tenantId!);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    };

    findByTransaction = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.service.findByTransaction(req.params.transactionId, req.tenantId!);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    };

    findByUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const limit = parseInt(req.query.limit as string) || 100;
            const result = await this.service.findByUser(req.params.userId, req.tenantId!, limit);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    };

    findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const query = {
                page: parseInt(req.query.page as string) || 1,
                pageSize: parseInt(req.query.pageSize as string) || 50,
                sortBy: req.query.sortBy as string || 'changedAt',
                sortDirection: (req.query.sortDirection as 'asc' | 'desc') || 'desc',
            };
            const result = await this.service.findAll(req.tenantId!, query);
            res.json({ success: true, ...result });
        } catch (err) { next(err); }
    };
}
