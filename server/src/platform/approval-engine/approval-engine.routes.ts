// ─── Approval Engine Routes ───────────────────────────────────────────────────

import { Router } from 'express';
import { ApprovalEngineController } from './approval-engine.controller';

export function createApprovalEngineRoutes(controller: ApprovalEngineController): Router {
    const router = Router();

    // Instances
    router.post('/submit', controller.submit);
    router.post('/:instanceId/approve', controller.approve);
    router.post('/:instanceId/reject', controller.reject);
    router.post('/:instanceId/recall', controller.recall);
    router.get('/pending', controller.getPending);
    router.get('/entity/:entityId', controller.getEntityApprovals);

    // Processes (admin)
    router.get('/processes', controller.listProcesses);
    router.post('/processes', controller.createProcess);
    router.patch('/processes/:id', controller.updateProcess);

    return router;
}
