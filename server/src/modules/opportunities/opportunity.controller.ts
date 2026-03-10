import { Request, Response, NextFunction } from 'express';
import { OpportunityService } from './opportunity.service';

export class OpportunityController {
    constructor(private readonly service: OpportunityService) { }

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.service.create(req.body, req.tenantId!, req.user!.id);
            res.status(201).json({ success: true, data: result });
        } catch (err) { next(err); }
    };

    findAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const query = {
                page: parseInt(req.query.page as string) || 1,
                pageSize: parseInt(req.query.pageSize as string) || 25,
                sortBy: req.query.sortBy as string,
                sortDirection: (req.query.sortDirection as 'asc' | 'desc') || 'desc',
                search: req.query.search as string,
                filters: req.query.filters ? JSON.parse(req.query.filters as string) : undefined,
            };
            const result = await this.service.findAll(req.tenantId!, query);
            res.json({ success: true, ...result });
        } catch (err) { next(err); }
    };

    findById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.service.findById(req.params.id, req.tenantId!);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.service.update(req.params.id, req.tenantId!, req.body, req.user!.id);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    };

    delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.service.softDelete(req.params.id, req.tenantId!, req.user!.id);
            res.status(204).send();
        } catch (err) { next(err); }
    };

    findByAccount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.service.findByAccountId(req.params.accountId, req.tenantId!);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    };
}
