import { IRepository } from '../../shared/types/repository';
import { Account } from './account.model';

export interface IAccountRepository extends IRepository<Account> {
    findByOwnerId(ownerId: string, tenantId: string): Promise<Account[]>;
    findByType(type: string, tenantId: string): Promise<Account[]>;
    search(query: string, tenantId: string): Promise<Account[]>;
}
