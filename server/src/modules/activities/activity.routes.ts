import { Router } from 'express';
import { ActivityController } from './activity.controller';
import { validate } from '../../shared/middleware/validation.middleware';
import { authorize } from '../../shared/middleware/role.middleware';
import { createActivitySchema, updateActivitySchema } from './activity.dto';

export function createActivityRoutes(controller: ActivityController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/:id', controller.findById);
    router.get('/opportunity/:opportunityId', controller.findByOpportunity);
    router.post('/', validate(createActivitySchema), authorize('Admin', 'Manager', 'Rep'), controller.create);
    router.patch('/:id', validate(updateActivitySchema), authorize('Admin', 'Manager', 'Rep'), controller.update);
    router.delete('/:id', authorize('Admin', 'Manager'), controller.delete);

    return router;
}
