import { IRepository } from '../../shared/types/repository';
import { Contact } from './contact.model';

export interface IContactRepository extends IRepository<Contact> {
    findByAccountId(accountId: string, tenantId: string): Promise<Contact[]>;
    findByEmail(email: string, tenantId: string): Promise<Contact | null>;
}
