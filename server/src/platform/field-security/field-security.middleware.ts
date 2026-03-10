// ─── Field Security Middleware ─────────────────────────────────────────────────
// Runs AFTER auth middleware, BEFORE controllers.
// Enforces field-level read/write permissions based on user role.
// ──────────────────────────────────────────────────────────────────────────────

import { Request, Response, NextFunction } from 'express';
import { FieldSecurityService } from './field-security.service';
import logger from '../../shared/utils/logger';

// Map route prefixes to object API names
const ROUTE_TO_OBJECT: Record<string, string> = {
    '/api/opportunities': 'Opportunity',
    '/api/accounts': 'Account',
    '/api/contacts': 'Contact',
    '/api/leads': 'Lead',
    '/api/activities': 'Activity',
    '/api/orders': 'Order',
};

function resolveObjectFromPath(path: string): string | null {
    for (const [prefix, objName] of Object.entries(ROUTE_TO_OBJECT)) {
        if (path.startsWith(prefix)) return objName;
    }
    return null;
}

export function createFieldSecurityMiddleware(fieldSecurityService: FieldSecurityService) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const objectApiName = resolveObjectFromPath(req.path);
        if (!objectApiName || !req.user || !req.tenantId) {
            return next(); // skip for non-entity routes or unauthenticated
        }

        try {
            const permissions = await fieldSecurityService.getPermissions(
                objectApiName, req.user.roles?.[0] || 'Viewer' as any, req.tenantId
            );

            // If no permissions configured for this object+role, allow everything
            if (permissions.size === 0) return next();

            // On WRITE requests: check for write violations
            if (['POST', 'PATCH', 'PUT'].includes(req.method) && req.body) {
                const violations = fieldSecurityService.getWriteViolations(
                    Object.keys(req.body), permissions
                );
                if (violations.length > 0) {
                    logger.warn(`[FLS] Write violation`, {
                        objectApiName, fields: violations, userId: req.user.id,
                    });
                    res.status(403).json({
                        success: false,
                        error: `Cannot write to restricted fields: ${violations.join(', ')}`,
                        code: 'FIELD_SECURITY_VIOLATION',
                    });
                    return;
                }
            }

            // On READ responses: strip restricted fields
            const originalJson = res.json.bind(res);
            res.json = function (body: any) {
                if (body?.data) {
                    body.data = fieldSecurityService.stripRestrictedFields(body.data, permissions);
                }
                return originalJson(body);
            };

            next();
        } catch (err) {
            logger.error(`[FLS] Middleware error`, { error: (err as Error).message });
            next(); // fail open — don't block on FLS errors
        }
    };
}
