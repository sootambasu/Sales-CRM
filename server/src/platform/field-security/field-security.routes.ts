// ─── Field Security Routes ────────────────────────────────────────────────────

import { Router } from 'express';
import { FieldSecurityController } from './field-security.controller';

export function createFieldSecurityRoutes(controller: FieldSecurityController): Router {
    const router = Router();

    router.get('/:objectApiName', controller.listPermissions);
    router.get('/:objectApiName/:fieldApiName', controller.listFieldPermissions);
    router.get('/:objectApiName/my-permissions', controller.getMyPermissions);
    router.post('/', controller.setPermission);

    return router;
}
