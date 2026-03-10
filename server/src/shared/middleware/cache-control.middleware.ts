import { Request, Response, NextFunction } from 'express';

/**
 * Response cache-control middleware.
 * Applies appropriate Cache-Control headers based on route patterns:
 * - Static assets: long-lived cache (Vite handles cache–busting via hashes)
 * - API reads (GET): short stale-while-revalidate for snappy UX
 * - API writes (POST/PATCH/DELETE): no-store
 */
export function cacheControlMiddleware(req: Request, res: Response, next: NextFunction): void {
    // API write operations — never cache
    if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
        res.setHeader('Cache-Control', 'no-store');
        return next();
    }

    // Dashboard data — more aggressively cached (refreshed by TanStack Query)
    if (req.path.startsWith('/api/dashboard')) {
        res.setHeader('Cache-Control', 'private, max-age=300, stale-while-revalidate=60');
        return next();
    }

    // API reads — short cache for UX, TanStack Query handles invalidation
    if (req.path.startsWith('/api/')) {
        res.setHeader('Cache-Control', 'private, max-age=30, stale-while-revalidate=15');
        return next();
    }

    // Health check — no cache
    res.setHeader('Cache-Control', 'no-cache');
    next();
}
