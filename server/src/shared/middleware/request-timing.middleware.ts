import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

/**
 * Request timing middleware.
 * Logs the elapsed time for each request and adds X-Response-Time header.
 */
export function requestTimingMiddleware(req: Request, res: Response, next: NextFunction): void {
    const start = process.hrtime.bigint();

    // Intercept writeHead to inject X-Response-Time before headers are sent
    const originalWriteHead = res.writeHead.bind(res);
    (res as any).writeHead = function (statusCode: number, ...args: any[]) {
        const elapsed = Number(process.hrtime.bigint() - start) / 1e6;
        res.setHeader('X-Response-Time', `${elapsed.toFixed(2)}ms`);
        return originalWriteHead(statusCode, ...args);
    };

    res.on('finish', () => {
        const elapsed = Number(process.hrtime.bigint() - start) / 1e6;

        if (elapsed > 1000) {
            logger.warn('Slow request detected', {
                method: req.method,
                path: req.originalUrl,
                statusCode: res.statusCode,
                duration: `${elapsed.toFixed(2)}ms`,
            });
        }
    });

    next();
}

