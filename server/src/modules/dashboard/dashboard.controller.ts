import { Request, Response, NextFunction } from 'express';
import { DashboardService } from './dashboard.service';

export class DashboardController {
    constructor(private readonly service: DashboardService) { }

    getDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const data = await this.service.getDashboard(req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };
}
