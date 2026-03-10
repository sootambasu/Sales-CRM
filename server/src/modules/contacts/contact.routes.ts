import { Router } from 'express';
import { ContactController } from './contact.controller';
import { validate } from '../../shared/middleware/validation.middleware';
import { authorize } from '../../shared/middleware/role.middleware';
import { createContactSchema, updateContactSchema } from './contact.dto';

export function createContactRoutes(controller: ContactController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/:id', controller.findById);
    router.get('/account/:accountId', controller.findByAccount);
    router.post('/', validate(createContactSchema), authorize('Admin', 'Manager', 'Rep'), controller.create);
    router.patch('/:id', validate(updateContactSchema), authorize('Admin', 'Manager', 'Rep'), controller.update);
    router.delete('/:id', authorize('Admin', 'Manager'), controller.delete);

    return router;
}
