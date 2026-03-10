import { BaseEntity, SubscriptionTier } from '../../shared/types/common';

export interface Tenant extends BaseEntity {
    name: string;
    slug: string;
    subscriptionTier: SubscriptionTier;
    isActive: boolean;
    settings: Record<string, unknown>;
}
