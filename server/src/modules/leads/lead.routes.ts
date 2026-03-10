import { Router } from 'express';
import { LeadController } from './lead.controller';
import { validate } from '../../shared/middleware/validation.middleware';
import { authorize } from '../../shared/middleware/role.middleware';
import { createLeadSchema, updateLeadSchema } from './lead.dto';

export function createLeadRoutes(controller: LeadController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/:id', controller.findById);
    router.post('/', validate(createLeadSchema), authorize('Admin', 'Manager', 'Rep'), controller.create);
    router.patch('/:id', validate(updateLeadSchema), authorize('Admin', 'Manager', 'Rep'), controller.update);
    router.post('/:id/convert', authorize('Admin', 'Manager', 'Rep'), controller.convert);
    router.delete('/:id', authorize('Admin', 'Manager'), controller.delete);

    return router;
}
