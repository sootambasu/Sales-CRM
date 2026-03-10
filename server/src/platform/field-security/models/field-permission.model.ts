// ─── Field Permission Model ───────────────────────────────────────────────────

import { BaseEntity, UserRole } from '../../../shared/types/common';

export interface FieldPermission extends BaseEntity {
    objectApiName: string;
    fieldApiName: string;
    role: UserRole;                 // Admin, Manager, Rep, Viewer
    profileId: string | null;       // future: granular profiles
    canRead: boolean;
    canWrite: boolean;
    isHidden: boolean;              // completely hidden from API + UI
}
