import { Lead } from './lead.model';
import { ILeadRepository } from './lead.repository';
import { IAuditLogRepository } from '../audit-log/audit-log.repository';
import { IAccountRepository } from '../accounts/account.repository';
import { IContactRepository } from '../contacts/contact.repository';
import { IOpportunityRepository } from '../opportunities/opportunity.repository';
import { CreateLeadDto, UpdateLeadDto } from './lead.dto';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { NotFoundError, ValidationError } from '../../shared/errors';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import logger from '../../shared/utils/logger';

export class LeadService {
    constructor(
        private readonly leadRepo: ILeadRepository,
        private readonly accountRepo: IAccountRepository,
        private readonly contactRepo: IContactRepository,
        private readonly opportunityRepo: IOpportunityRepository,
        private readonly auditLogRepo: IAuditLogRepository
    ) { }

    async create(dto: CreateLeadDto, tenantId: string, userId: string): Promise<Lead> {
        const timestamp = now();
        const lead = await this.leadRepo.create({
            ...dto,
            id: generateId(),
            tenantId,
            convertedAccountId: null,
            convertedContactId: null,
            convertedOpportunityId: null,
            convertedAt: null,
            createdBy: userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false,
        });

        await this.auditLogRepo.create({
            tenantId, entityType: 'Lead', entityId: lead.id,
            action: 'Create', changes: { created: { before: null, after: dto } },
            performedBy: userId, performedAt: timestamp, ipAddress: '', createdBy: userId,
        });

        return lead;
    }

    async update(id: string, tenantId: string, dto: UpdateLeadDto, userId: string): Promise<Lead> {
        const current = await this.leadRepo.findById(id, tenantId);
        if (!current) throw new NotFoundError('Lead', id);
        if (current.convertedAt) throw new ValidationError({ lead: ['Cannot update a converted lead'] });

        const updated = await this.leadRepo.update(id, tenantId, { ...dto, updatedAt: now() });
        await this.auditLogRepo.create({
            tenantId, entityType: 'Lead', entityId: id,
            action: 'Update', changes: { updated: { before: current, after: dto } },
            performedBy: userId, performedAt: now(), ipAddress: '', createdBy: userId,
        });
        return updated;
    }

    // Lead conversion: creates Account + Contact + Opportunity from a lead
    async convert(
        id: string,
        tenantId: string,
        userId: string,
        oppName?: string,
        oppAmount?: number,
        oppExpectedClose?: string
    ): Promise<{ accountId: string; contactId: string; opportunityId: string | null }> {
        const lead = await this.leadRepo.findById(id, tenantId);
        if (!lead) throw new NotFoundError('Lead', id);
        if (lead.convertedAt) throw new ValidationError({ lead: ['Lead already converted'] });

        const timestamp = now();

        // Create Account
        const accountId = generateId();
        await this.accountRepo.create({
            id: accountId, tenantId, name: lead.company,
            industry: '', type: 'Prospect', website: '', phone: lead.phone,
            address: '', ownerId: lead.ownerId,
            createdBy: userId, createdAt: timestamp, updatedAt: timestamp, isDeleted: false,
        });

        // Create Contact
        const contactId = generateId();
        await this.contactRepo.create({
            id: contactId, tenantId, firstName: lead.firstName, lastName: lead.lastName,
            email: lead.email, phone: lead.phone, title: '', accountId, isPrimary: true,
            createdBy: userId, createdAt: timestamp, updatedAt: timestamp, isDeleted: false,
        });

        // Optionally create Opportunity
        let opportunityId: string | null = null;
        if (oppName) {
            opportunityId = generateId();
            await this.opportunityRepo.create({
                id: opportunityId, tenantId, name: oppName, accountId, contactId,
                ownerId: lead.ownerId, stage: 'Prospecting', stageRank: 1,
                probability: 10, amount: oppAmount || 0,
                weightedValue: (oppAmount || 0) * 0.1,
                expectedCloseDate: oppExpectedClose || '',
                actualCloseDate: null, stageEntryDate: timestamp,
                lastActivityDate: null, forecastCategory: 'Pipeline',
                riskScore: 0, riskLevel: 'Low', isStagnant: false, isOverdue: false,
                source: lead.source, lostReason: null, notes: '',
                createdBy: userId, createdAt: timestamp, updatedAt: timestamp, isDeleted: false,
            });
        }

        // Update lead as converted
        await this.leadRepo.update(id, tenantId, {
            status: 'Converted',
            convertedAccountId: accountId,
            convertedContactId: contactId,
            convertedOpportunityId: opportunityId,
            convertedAt: timestamp,
            updatedAt: timestamp,
        });

        await this.auditLogRepo.create({
            tenantId, entityType: 'Lead', entityId: id,
            action: 'Update', changes: { conversion: { before: { status: lead.status }, after: { status: 'Converted', accountId, contactId, opportunityId } } },
            performedBy: userId, performedAt: timestamp, ipAddress: '', createdBy: userId,
        });

        logger.info(`Lead converted: ${id} → Account: ${accountId}, Contact: ${contactId}`, { tenantId });

        return { accountId, contactId, opportunityId };
    }

    async findById(id: string, tenantId: string): Promise<Lead> {
        const lead = await this.leadRepo.findById(id, tenantId);
        if (!lead) throw new NotFoundError('Lead', id);
        return lead;
    }

    async findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<Lead>> {
        return this.leadRepo.findAll(tenantId, query);
    }

    async softDelete(id: string, tenantId: string, userId: string): Promise<void> {
        const lead = await this.leadRepo.findById(id, tenantId);
        if (!lead) throw new NotFoundError('Lead', id);
        await this.leadRepo.softDelete(id, tenantId);
    }
}
