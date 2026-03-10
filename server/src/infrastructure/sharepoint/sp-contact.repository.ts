import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IContactRepository } from '../../modules/contacts/contact.repository';
import { Contact } from '../../modules/contacts/contact.model';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPContactRepository extends BaseSharePointRepository<Contact> implements IContactRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Contacts); }

    async findByAccountId(accountId: string, tenantId: string): Promise<Contact[]> {
        return this.findByField('accountId', accountId, tenantId);
    }

    async findByEmail(email: string, tenantId: string): Promise<Contact | null> {
        const results = await this.findByField('email', email, tenantId);
        return results[0] || null;
    }
}
