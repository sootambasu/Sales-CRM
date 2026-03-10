import { IRepository } from '../../shared/types/repository';
import { Lead } from './lead.model';

export interface ILeadRepository extends IRepository<Lead> {
    findByOwnerId(ownerId: string, tenantId: string): Promise<Lead[]>;
    findByStatus(status: string, tenantId: string): Promise<Lead[]>;
}
