// ─── Field Audit Routes ───────────────────────────────────────────────────────

import { Router } from 'express';
import { FieldAuditController } from './field-audit.controller';

export function createFieldAuditRoutes(controller: FieldAuditController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/entity/:entityType/:entityId', controller.findByEntity);
    router.get('/field/:entityType/:fieldName', controller.findByField);
    router.get('/transaction/:transactionId', controller.findByTransaction);
    router.get('/user/:userId', controller.findByUser);

    return router;
}
