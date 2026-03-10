import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

// ─── Zod Validation Middleware ────────────────────────────────────────────────
// Usage: router.post('/', validate(createOpportunitySchema), controller.create)
// ──────────────────────────────────────────────────────────────────────────────

export function validate(schema: ZodSchema) {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            req.body = schema.parse(req.body);
            next();
        } catch (err) {
            if (err instanceof ZodError) {
                const errors: Record<string, string[]> = {};
                for (const issue of err.issues) {
                    const path = issue.path.join('.');
                    if (!errors[path]) errors[path] = [];
                    errors[path].push(issue.message);
                }
                res.status(422).json({
                    success: false,
                    error: 'Validation failed',
                    code: 'VALIDATION_ERROR',
                    details: errors,
                });
                return;
            }
            next(err);
        }
    };
}

export function validateQuery(schema: ZodSchema) {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            req.query = schema.parse(req.query) as any;
            next();
        } catch (err) {
            if (err instanceof ZodError) {
                const errors: Record<string, string[]> = {};
                for (const issue of err.issues) {
                    const path = issue.path.join('.');
                    if (!errors[path]) errors[path] = [];
                    errors[path].push(issue.message);
                }
                res.status(422).json({
                    success: false,
                    error: 'Query validation failed',
                    code: 'VALIDATION_ERROR',
                    details: errors,
                });
                return;
            }
            next(err);
        }
    };
}
