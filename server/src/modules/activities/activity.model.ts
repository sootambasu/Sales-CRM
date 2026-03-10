import { BaseEntity, ActivityType, ActivityStatus } from '../../shared/types/common';

export interface Activity extends BaseEntity {
    type: ActivityType;
    subject: string;
    description: string;
    dueDate: string | null;
    completedAt: string | null;
    status: ActivityStatus;
    opportunityId: string | null;
    accountId: string | null;
    contactId: string | null;
    ownerId: string;
}
