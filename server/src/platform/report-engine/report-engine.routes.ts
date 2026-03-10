import { Router } from 'express';
import { ReportEngineController } from './report-engine.controller';

export function createReportEngineRoutes(controller: ReportEngineController): Router {
    const router = Router();

    // Reports
    router.get('/reports', controller.listReports);
    router.get('/reports/:id', controller.getReport);
    router.post('/reports', controller.createReport);
    router.patch('/reports/:id', controller.updateReport);
    router.post('/reports/:id/run', controller.runReport);

    // Dashboards
    router.get('/dashboards', controller.listDashboards);
    router.get('/dashboards/:id', controller.getDashboard);
    router.post('/dashboards', controller.createDashboard);
    router.patch('/dashboards/:id', controller.updateDashboard);

    // Folders
    router.get('/folders', controller.listFolders);
    router.post('/folders', controller.createFolder);

    return router;
}
