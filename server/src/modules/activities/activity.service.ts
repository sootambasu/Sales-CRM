import { Activity } from './activity.model';
import { IActivityRepository } from './activity.repository';
import { IAuditLogRepository } from '../audit-log/audit-log.repository';
import { IOpportunityRepository } from '../opportunities/opportunity.repository';
import { LeadService } from '../leads/lead.service';
import { CreateActivityDto, UpdateActivityDto } from './activity.dto';
import { generateId } from '../../shared/utils/id-generator';
import { now, addMonths } from '../../shared/utils/date.utils';
import { NotFoundError } from '../../shared/errors';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import { STAGNATION_THRESHOLD_DAYS } from '../../config/stage-pipeline.config';
import logger from '../../shared/utils/logger';

export interface ActivityCreateResult {
    activity: Activity;
    createdLeadId: string | null;
}

export class ActivityService {
    constructor(
        private readonly activityRepo: IActivityRepository,
        private readonly opportunityRepo: IOpportunityRepository,
        private readonly auditLogRepo: IAuditLogRepository,
        private readonly leadService?: LeadService
    ) { }

    async create(dto: CreateActivityDto, tenantId: string, userId: string): Promise<ActivityCreateResult> {
        const timestamp = now();
        let createdLeadId: string | null = null;

        // ── Pipeline: Activity → Lead auto-creation ──────────────
        // When an Activity is completed with createLead=true, automatically create a new Lead.
        if (
            dto.createLead &&
            dto.status === 'Completed' &&
            this.leadService
        ) {
            const firstName = dto.leadFirstName || 'Unknown';
            const lastName = dto.leadLastName || 'Prospect';
            const company = dto.leadCompany || 'Unknown Company';

            const newLead = await this.leadService.create(
                {
                    firstName,
                    lastName,
                    company,
                    email: '',
                    phone: '',
                    source: 'Cold', // Using recognized Lead Source enum
                    status: 'New',
                    ownerId: dto.ownerId,
                },
                tenantId,
                userId
            );

            createdLeadId = newLead.id;

            logger.info(`Pipeline: Activity auto-created Lead ${newLead.id}`, {
                tenantId,
                activitySubject: dto.subject,
                leadName: `${firstName} ${lastName}`,
            });
        }

        const activity = await this.activityRepo.create({
            ...dto,
            id: generateId(),
            tenantId,
            createdBy: userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false,
        });

        // Update linked opportunity's lastActivityDate
        if (dto.opportunityId) {
            const activityDate = timestamp;
            await this.opportunityRepo.update(dto.opportunityId, tenantId, {
                lastActivityDate: activityDate,
                isStagnant: false,
                updatedAt: timestamp,
            });
        }

        await this.auditLogRepo.create({
            tenantId, entityType: 'Activity', entityId: activity.id,
            action: 'Create', changes: {
                created: { before: null, after: dto },
                ...(createdLeadId ? { pipelineLeadCreated: { before: null, after: createdLeadId } } : {}),
            },
            performedBy: userId, performedAt: timestamp, ipAddress: '', createdBy: userId,
        });

        return { activity, createdLeadId };
    }

    async update(id: string, tenantId: string, dto: UpdateActivityDto, userId: string): Promise<Activity> {
        const current = await this.activityRepo.findById(id, tenantId);
        if (!current) throw new NotFoundError('Activity', id);

        const updated = await this.activityRepo.update(id, tenantId, { ...dto, updatedAt: now() });

        // If completed, update opportunity lastActivityDate
        if (dto.status === 'Completed' && current.opportunityId) {
            await this.opportunityRepo.update(current.opportunityId, tenantId, {
                lastActivityDate: now(),
                isStagnant: false,
                updatedAt: now(),
            });
        }

        return updated;
    }

    async findById(id: string, tenantId: string): Promise<Activity> {
        const activity = await this.activityRepo.findById(id, tenantId);
        if (!activity) throw new NotFoundError('Activity', id);
        return activity;
    }

    async findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<Activity>> {
        return this.activityRepo.findAll(tenantId, query);
    }

    async findByOpportunityId(opportunityId: string, tenantId: string): Promise<Activity[]> {
        return this.activityRepo.findByOpportunityId(opportunityId, tenantId);
    }

    async softDelete(id: string, tenantId: string, userId: string): Promise<void> {
        await this.activityRepo.softDelete(id, tenantId);
    }
}
