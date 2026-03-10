import { Router } from 'express';
import { OpportunityController } from './opportunity.controller';
import { validate } from '../../shared/middleware/validation.middleware';
import { authorize } from '../../shared/middleware/role.middleware';
import { createOpportunitySchema, updateOpportunitySchema } from './opportunity.dto';

export function createOpportunityRoutes(controller: OpportunityController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/:id', controller.findById);
    router.get('/account/:accountId', controller.findByAccount);
    router.post('/', validate(createOpportunitySchema), authorize('Admin', 'Manager', 'Rep'), controller.create);
    router.patch('/:id', validate(updateOpportunitySchema), authorize('Admin', 'Manager', 'Rep'), controller.update);
    router.delete('/:id', authorize('Admin', 'Manager'), controller.delete);

    return router;
}
