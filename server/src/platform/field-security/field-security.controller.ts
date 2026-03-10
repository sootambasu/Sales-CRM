// ─── Field Security Controller ────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { FieldSecurityService } from './field-security.service';

export class FieldSecurityController {
    constructor(private readonly service: FieldSecurityService) { }

    listPermissions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listPermissions(req.params.objectApiName, req.tenantId!);
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    listFieldPermissions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.listFieldPermissions(
                req.params.objectApiName, req.params.fieldApiName, req.tenantId!
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    setPermission = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const data = await this.service.setPermission(
                { ...req.body, tenantId: req.tenantId! }, req.user?.id || 'system'
            );
            res.json({ success: true, data });
        } catch (err) { next(err); }
    };

    getMyPermissions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const role = req.user?.roles?.[0] || 'Viewer';
            const data = await this.service.getPermissions(req.params.objectApiName, role as any, req.tenantId!);
            res.json({ success: true, data: Object.fromEntries(data) });
        } catch (err) { next(err); }
    };
}
