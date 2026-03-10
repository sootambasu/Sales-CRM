// ─── Territory Service ────────────────────────────────────────────────────────

import {
    Territory, TerritoryAssignment, AccountTerritoryAssignment,
    TerritoryAssignmentRule, TerritoryNode,
} from './models/territory.models';
import {
    ITerritoryRepository, ITerritoryAssignmentRepository,
    IAccountTerritoryRepository, ITerritoryRuleRepository,
} from './territory.repository';
import { generateId } from '../../shared/utils/id-generator';
import { now } from '../../shared/utils/date.utils';
import { QueryOptions, PaginatedResult } from '../../shared/types/pagination';
import logger from '../../shared/utils/logger';

export class TerritoryService {
    constructor(
        private readonly territoryRepo: ITerritoryRepository,
        private readonly assignmentRepo: ITerritoryAssignmentRepository,
        private readonly accountTerritoryRepo: IAccountTerritoryRepository,
        private readonly ruleRepo: ITerritoryRuleRepository
    ) { }

    // ── Territory CRUD ───────────────────────────────────────────────────────
    async create(dto: Partial<Territory> & { tenantId: string }, userId: string): Promise<Territory> {
        return this.territoryRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async update(id: string, tenantId: string, dto: Partial<Territory>): Promise<Territory> {
        return this.territoryRepo.update(id, tenantId, dto);
    }

    async findAll(tenantId: string): Promise<PaginatedResult<Territory>> {
        return this.territoryRepo.findAll(tenantId);
    }

    // ── Hierarchy Resolution ─────────────────────────────────────────────────
    async getHierarchy(tenantId: string): Promise<TerritoryNode[]> {
        const territories = await this.territoryRepo.findActive(tenantId);
        const roots = territories.filter(t => t.parentTerritoryId == null);

        const buildNode = async (territory: Territory): Promise<TerritoryNode> => {
            const children = territories.filter(t => t.parentTerritoryId === territory.id);
            const members = await this.assignmentRepo.findByTerritory(territory.id, tenantId);
            const accounts = await this.accountTerritoryRepo.findByTerritory(territory.id, tenantId);

            return {
                territory,
                children: await Promise.all(children.map(c => buildNode(c))),
                members: members.filter(m => m.isActive),
                accountCount: accounts.length,
            };
        };

        return Promise.all(roots.map(r => buildNode(r)));
    }

    // ── User Assignments ─────────────────────────────────────────────────────
    async assignUser(dto: Partial<TerritoryAssignment> & { tenantId: string }, userId: string): Promise<TerritoryAssignment> {
        return this.assignmentRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async getUserTerritories(userId: string, tenantId: string): Promise<TerritoryAssignment[]> {
        return this.assignmentRepo.findByUser(userId, tenantId);
    }

    // ── Account Assignments ──────────────────────────────────────────────────
    async assignAccount(dto: Partial<AccountTerritoryAssignment> & { tenantId: string }, userId: string): Promise<AccountTerritoryAssignment> {
        return this.accountTerritoryRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async getAccountTerritories(accountId: string, tenantId: string): Promise<AccountTerritoryAssignment[]> {
        return this.accountTerritoryRepo.findByAccount(accountId, tenantId);
    }

    // ── Rule-Based Assignment ────────────────────────────────────────────────
    async runAssignmentRules(
        record: Record<string, unknown>,
        tenantId: string,
        userId: string
    ): Promise<AccountTerritoryAssignment | null> {
        const rules = await this.ruleRepo.findActive(tenantId);
        const sorted = rules.sort((a, b) => a.executionOrder - b.executionOrder);

        for (const rule of sorted) {
            const matches = rule.criteria.every(c => {
                const val = record[c.field];
                switch (c.operator) {
                    case 'eq': return val === c.value;
                    case 'neq': return val !== c.value;
                    case 'contains': return typeof val === 'string' && val.includes(c.value as string);
                    case 'in': return Array.isArray(c.value) && (c.value as unknown[]).includes(val);
                    case 'gte': return (val as number) >= (c.value as number);
                    case 'lte': return (val as number) <= (c.value as number);
                    default: return false;
                }
            });

            if (matches) {
                const assignment = await this.accountTerritoryRepo.create({
                    tenantId,
                    accountId: record.id as string,
                    territoryId: rule.targetTerritoryId,
                    assignmentType: 'Rule',
                    isPrimary: true,
                    id: generateId(),
                    createdBy: userId,
                    createdAt: now(),
                    updatedAt: now(),
                    isDeleted: false,
                });
                logger.info(`[Territory] Auto-assigned account ${record.id} to territory ${rule.targetTerritoryId}`, { tenantId });
                return assignment;
            }
        }
        return null;
    }

    // ── Rules CRUD ───────────────────────────────────────────────────────────
    async createRule(dto: Partial<TerritoryAssignmentRule> & { tenantId: string }, userId: string): Promise<TerritoryAssignmentRule> {
        return this.ruleRepo.create({
            ...dto, id: generateId(), createdBy: userId,
            createdAt: now(), updatedAt: now(), isDeleted: false,
        });
    }

    async listRules(tenantId: string): Promise<PaginatedResult<TerritoryAssignmentRule>> {
        return this.ruleRepo.findAll(tenantId);
    }
}
