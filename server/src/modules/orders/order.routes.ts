import { Router } from 'express';
import { OrderController } from './order.controller';
import { validate } from '../../shared/middleware/validation.middleware';
import { authorize } from '../../shared/middleware/role.middleware';
import { createOrderSchema, updateOrderSchema } from './order.dto';

export function createOrderRoutes(controller: OrderController): Router {
    const router = Router();

    router.get('/', controller.findAll);
    router.get('/:id', controller.findById);
    router.get('/opportunity/:opportunityId', controller.findByOpportunity);
    router.get('/account/:accountId', controller.findByAccount);
    router.post('/', validate(createOrderSchema), authorize('Admin', 'Manager'), controller.create);
    router.patch('/:id', validate(updateOrderSchema), authorize('Admin', 'Manager'), controller.update);
    router.delete('/:id', authorize('Admin'), controller.delete);

    return router;
}
