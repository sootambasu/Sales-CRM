import { Router } from 'express';
import { BulkOperationsController } from './bulk-operations.controller';

export function createBulkOperationsRoutes(controller: BulkOperationsController): Router {
    const router = Router();

    router.post('/', controller.submit);
    router.get('/', controller.getRecent);
    router.get('/:jobId', controller.getJob);
    router.post('/:jobId/abort', controller.abort);

    return router;
}
