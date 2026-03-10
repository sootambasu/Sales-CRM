import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors';
import logger from '../utils/logger';

// ─── Centralized Error Handler ────────────────────────────────────────────────
// Catches all errors. Maps AppError subclasses to proper HTTP responses.
// Never leaks stack traces in production.
// ──────────────────────────────────────────────────────────────────────────────

export function errorHandlerMiddleware(
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    if (err instanceof AppError) {
        logger.warn(`[${err.code}] ${err.message}`, {
            statusCode: err.statusCode,
            path: req.path,
            method: req.method,
        });

        res.status(err.statusCode).json({
            success: false,
            error: err.message,
            code: err.code,
            ...((err as any).errors ? { details: (err as any).errors } : {}),
        });
        return;
    }

    // Unexpected errors
    logger.error('Unhandled error', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
    });

    res.status(500).json({
        success: false,
        error: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message,
        code: 'INTERNAL_ERROR',
    });
}
