import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../errors';

// ─── Tenant Middleware ────────────────────────────────────────────────────────
// Ensures tenantId is present on every request. Extracted from JWT by auth middleware.
// Falls back to X-Tenant-Id header for service-to-service calls.
// ──────────────────────────────────────────────────────────────────────────────

export function tenantMiddleware(req: Request, _res: Response, next: NextFunction): void {
    // Already set by auth middleware
    if (req.tenantId) return next();

    // Fallback: header-based tenant (for internal service calls)
    const headerTenant = req.headers['x-tenant-id'] as string | undefined;
    if (headerTenant) {
        req.tenantId = headerTenant;
        return next();
    }

    return next(new UnauthorizedError('Tenant context is required'));
}
