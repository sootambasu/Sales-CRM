import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { authConfig } from '../../config/auth.config';
import { UnauthorizedError } from '../errors';
import { AuthUser } from '../types/auth.types';
import logger from '../utils/logger';

// ─── JWKS Client ──────────────────────────────────────────────────────────────
const client = jwksClient({
    jwksUri: authConfig.jwksUri,
    cache: true,
    rateLimit: true,
    jwksRequestsPerMinute: 10,
});

function getSigningKey(header: jwt.JwtHeader, callback: jwt.SigningKeyCallback): void {
    client.getSigningKey(header.kid, (err, key) => {
        if (err) return callback(err);
        const signingKey = key?.getPublicKey();
        callback(null, signingKey);
    });
}

// ─── Auth Middleware ──────────────────────────────────────────────────────────
export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        // In dev mode, allow a mock user for testing
        if (process.env.NODE_ENV === 'development' && process.env.SKIP_AUTH === 'true') {
            req.user = {
                id: 'usr-001',
                azureAdId: 'dev-aad-001',
                email: 'sarah.chen@acmeglobal.com',
                displayName: 'Sarah Chen (Admin)',
                tenantId: 'dev-tenant-001',
                roles: ['Admin'],
            };
            req.tenantId = 'dev-tenant-001';
            return next();
        }
        return next(new UnauthorizedError('Missing or invalid Authorization header'));
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(
        token,
        getSigningKey as any,
        {
            audience: authConfig.audience,
            issuer: authConfig.issuer,
            algorithms: ['RS256'],
        },
        (err, decoded) => {
            if (err) {
                logger.warn('JWT verification failed', { error: err.message });
                return next(new UnauthorizedError('Invalid or expired token'));
            }

            const payload = decoded as any;
            const user: AuthUser = {
                id: payload.oid || payload.sub,
                azureAdId: payload.oid || payload.sub,
                email: payload.preferred_username || payload.email || '',
                displayName: payload.name || '',
                tenantId: payload.tenantId || payload.tid || '',
                roles: payload.roles || ['Viewer'],
            };

            req.user = user;
            req.tenantId = user.tenantId;
            next();
        }
    );
}
