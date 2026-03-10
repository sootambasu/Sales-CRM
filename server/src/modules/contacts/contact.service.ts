import { Contact } from './contact.model';
import { IContactRepository } from './contact.repository';
import { IAuditLogRepository } from '../audit-log/audit-log.repository';
import { CreateContactDto, UpdateContactDto } from './contact.dto';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { NotFoundError } from '../../shared/errors';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';

export class ContactService {
    constructor(
        private readonly contactRepo: IContactRepository,
        private readonly auditLogRepo: IAuditLogRepository
    ) { }

    async create(dto: CreateContactDto, tenantId: string, userId: string): Promise<Contact> {
        const timestamp = now();
        const contact = await this.contactRepo.create({
            ...dto,
            id: generateId(),
            tenantId,
            createdBy: userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false,
        });

        await this.auditLogRepo.create({
            tenantId, entityType: 'Contact', entityId: contact.id,
            action: 'Create', changes: { created: { before: null, after: dto } },
            performedBy: userId, performedAt: timestamp, ipAddress: '', createdBy: userId,
        });

        return contact;
    }

    async update(id: string, tenantId: string, dto: UpdateContactDto, userId: string): Promise<Contact> {
        const current = await this.contactRepo.findById(id, tenantId);
        if (!current) throw new NotFoundError('Contact', id);
        const updated = await this.contactRepo.update(id, tenantId, { ...dto, updatedAt: now() });
        await this.auditLogRepo.create({
            tenantId, entityType: 'Contact', entityId: id,
            action: 'Update', changes: { updated: { before: current, after: dto } },
            performedBy: userId, performedAt: now(), ipAddress: '', createdBy: userId,
        });
        return updated;
    }

    async findById(id: string, tenantId: string): Promise<Contact> {
        const contact = await this.contactRepo.findById(id, tenantId);
        if (!contact) throw new NotFoundError('Contact', id);
        return contact;
    }

    async findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<Contact>> {
        return this.contactRepo.findAll(tenantId, query);
    }

    async findByAccountId(accountId: string, tenantId: string): Promise<Contact[]> {
        return this.contactRepo.findByAccountId(accountId, tenantId);
    }

    async softDelete(id: string, tenantId: string, userId: string): Promise<void> {
        const contact = await this.contactRepo.findById(id, tenantId);
        if (!contact) throw new NotFoundError('Contact', id);
        await this.contactRepo.softDelete(id, tenantId);
        await this.auditLogRepo.create({
            tenantId, entityType: 'Contact', entityId: id,
            action: 'Delete', changes: { deleted: { before: contact, after: null } },
            performedBy: userId, performedAt: now(), ipAddress: '', createdBy: userId,
        });
    }
}
