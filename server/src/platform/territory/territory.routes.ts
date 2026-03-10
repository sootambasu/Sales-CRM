// ─── Territory Routes ─────────────────────────────────────────────────────────

import { Router } from 'express';
import { TerritoryController } from './territory.controller';

export function createTerritoryRoutes(controller: TerritoryController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/hierarchy', controller.getHierarchy);
    router.post('/', controller.create);
    router.patch('/:id', controller.update);

    // User assignments
    router.post('/assignments/user', controller.assignUser);
    router.get('/assignments/user/:userId', controller.getUserTerritories);

    // Account assignments
    router.post('/assignments/account', controller.assignAccount);
    router.get('/assignments/account/:accountId', controller.getAccountTerritories);

    // Rules
    router.get('/rules', controller.listRules);
    router.post('/rules', controller.createRule);
    router.post('/rules/run', controller.runAssignmentRules);

    return router;
}
