import { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors';
import { UserRole } from '../types/common';

// ─── Role-Based Access Control Middleware ─────────────────────────────────────
// Usage: router.get('/admin', authorize('Admin', 'Manager'), controller.handler)
// ──────────────────────────────────────────────────────────────────────────────

export function authorize(...allowedRoles: UserRole[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            return next(new UnauthorizedError('Authentication required'));
        }

        const userRoles = req.user.roles || [];
        const hasRole = allowedRoles.some(role => userRoles.includes(role));

        if (!hasRole) {
            return next(
                new ForbiddenError(
                    `Requires one of roles: ${allowedRoles.join(', ')}. You have: ${userRoles.join(', ')}`
                )
            );
        }

        next();
    };
}
