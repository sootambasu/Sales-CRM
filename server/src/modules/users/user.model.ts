import { BaseEntity, UserRole } from '../../shared/types/common';

export interface User extends BaseEntity {
    email: string;
    displayName: string;
    role: UserRole;
    azureAdId: string;
    isActive: boolean;
}
