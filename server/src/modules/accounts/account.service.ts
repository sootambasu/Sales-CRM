import { Account } from './account.model';
import { IAccountRepository } from './account.repository';
import { IAuditLogRepository } from '../audit-log/audit-log.repository';
import { CreateAccountDto, UpdateAccountDto } from './account.dto';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { NotFoundError } from '../../shared/errors';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import { IEventBus } from '../../infrastructure/event-bus/event-bus';
import { RecordCreatedEvent, RecordUpdatedEvent } from '../../infrastructure/event-bus/domain-events';

export class AccountService {
    constructor(
        private readonly accountRepo: IAccountRepository,
        private readonly auditLogRepo: IAuditLogRepository,
        private readonly eventBus?: IEventBus
    ) { }

    async create(dto: CreateAccountDto, tenantId: string, userId: string): Promise<Account> {
        const timestamp = now();
        const account = await this.accountRepo.create({
            ...dto,
            id: generateId(),
            tenantId,
            createdBy: userId,
            createdAt: timestamp,
            updatedAt: timestamp,
            isDeleted: false,
        });

        await this.auditLogRepo.create({
            tenantId, entityType: 'Account', entityId: account.id,
            action: 'Create', changes: { created: { before: null, after: dto } },
            performedBy: userId, performedAt: timestamp, ipAddress: '', createdBy: userId,
        });

        if (this.eventBus) {
            await this.eventBus.publish({
                eventId: generateId(), eventType: 'RecordCreated', tenantId, timestamp,
                userId, entityType: 'Account', entityId: account.id,
                newRecord: account as unknown as Record<string, unknown>,
            } as RecordCreatedEvent);
        }

        return account;
    }

    async update(id: string, tenantId: string, dto: UpdateAccountDto, userId: string): Promise<Account> {
        const current = await this.accountRepo.findById(id, tenantId);
        if (!current) throw new NotFoundError('Account', id);

        const updated = await this.accountRepo.update(id, tenantId, { ...dto, updatedAt: now() });

        await this.auditLogRepo.create({
            tenantId, entityType: 'Account', entityId: id,
            action: 'Update', changes: { updated: { before: current, after: dto } },
            performedBy: userId, performedAt: now(), ipAddress: '', createdBy: userId,
        });

        if (this.eventBus) {
            const changedFields = Object.keys(dto).filter(k => (current as any)[k] !== (dto as any)[k]);
            await this.eventBus.publish({
                eventId: generateId(), eventType: 'RecordUpdated', tenantId, timestamp: now(),
                userId, entityType: 'Account', entityId: id,
                previousRecord: current as unknown as Record<string, unknown>,
                newRecord: updated as unknown as Record<string, unknown>,
                changedFields,
            } as RecordUpdatedEvent);
        }

        return updated;
    }

    async findById(id: string, tenantId: string): Promise<Account> {
        const account = await this.accountRepo.findById(id, tenantId);
        if (!account) throw new NotFoundError('Account', id);
        return account;
    }

    async findAll(tenantId: string, query?: QueryOptions): Promise<PaginatedResult<Account>> {
        return this.accountRepo.findAll(tenantId, query);
    }

    async search(queryStr: string, tenantId: string): Promise<Account[]> {
        return this.accountRepo.search(queryStr, tenantId);
    }

    async softDelete(id: string, tenantId: string, userId: string): Promise<void> {
        const account = await this.accountRepo.findById(id, tenantId);
        if (!account) throw new NotFoundError('Account', id);
        await this.accountRepo.softDelete(id, tenantId);
        await this.auditLogRepo.create({
            tenantId, entityType: 'Account', entityId: id,
            action: 'Delete', changes: { deleted: { before: account, after: null } },
            performedBy: userId, performedAt: now(), ipAddress: '', createdBy: userId,
        });
    }
}
