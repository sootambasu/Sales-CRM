import { Router } from 'express';
import { DashboardController } from './dashboard.controller';

export function createDashboardRoutes(controller: DashboardController): Router {
    const router = Router();
    router.get('/', controller.getDashboard);
    return router;
}
