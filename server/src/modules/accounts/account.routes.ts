import { Router } from 'express';
import { AccountController } from './account.controller';
import { validate } from '../../shared/middleware/validation.middleware';
import { authorize } from '../../shared/middleware/role.middleware';
import { createAccountSchema, updateAccountSchema } from './account.dto';

export function createAccountRoutes(controller: AccountController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/search', controller.search);
    router.get('/:id', controller.findById);
    router.post('/', validate(createAccountSchema), authorize('Admin', 'Manager', 'Rep'), controller.create);
    router.patch('/:id', validate(updateAccountSchema), authorize('Admin', 'Manager', 'Rep'), controller.update);
    router.delete('/:id', authorize('Admin', 'Manager'), controller.delete);

    return router;
}
