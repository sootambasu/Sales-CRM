import { UserRole } from './common';

// ─── Auth Types ───────────────────────────────────────────────────────────────

export interface TokenPayload {
    sub: string;            // Azure AD object ID
    email: string;
    name: string;
    tenantId: string;       // Q360 tenant ID (from custom claim or mapping)
    roles: UserRole[];
    iat?: number;
    exp?: number;
}

export interface AuthUser {
    id: string;             // Q360 user ID
    azureAdId: string;      // Azure AD object ID
    email: string;
    displayName: string;
    tenantId: string;
    roles: UserRole[];
}

// Extend Express Request
declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
            tenantId?: string;
        }
    }
}
