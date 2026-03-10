import { BaseEntity, LeadSource, LeadStatus } from '../../shared/types/common';

export interface Lead extends BaseEntity {
    firstName: string;
    lastName: string;
    email: string;
    company: string;
    phone: string;
    source: LeadSource;
    status: LeadStatus;
    ownerId: string;
    convertedAccountId: string | null;
    convertedContactId: string | null;
    convertedOpportunityId: string | null;
    convertedAt: string | null;
}
