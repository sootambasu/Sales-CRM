import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IAccountRepository } from '../../modules/accounts/account.repository';
import { Account } from '../../modules/accounts/account.model';
import { SP_LISTS } from '../../config/sharepoint.config';
import { tenantFilter, toSPField, fromSharePointItem } from './sharepoint.mapper';

export class SPAccountRepository
    extends BaseSharePointRepository<Account>
    implements IAccountRepository {
    constructor(client: ISharePointClient) {
        super(client, SP_LISTS.Accounts);
    }

    async findByOwnerId(ownerId: string, tenantId: string): Promise<Account[]> {
        return this.findByField('ownerId', ownerId, tenantId);
    }

    async findByType(type: string, tenantId: string): Promise<Account[]> {
        return this.findByField('type', type, tenantId);
    }

    async search(query: string, tenantId: string): Promise<Account[]> {
        // SharePoint doesn't support LIKE queries, so we fetch all and filter in-memory
        const filter = tenantFilter(tenantId);
        const items = await this.client.getListItems(this.listName, filter);
        const accounts = items.map(item => fromSharePointItem<Account>(item));
        const queryLower = query.toLowerCase();
        return accounts.filter(a =>
            a.name.toLowerCase().includes(queryLower) ||
            a.industry?.toLowerCase().includes(queryLower) ||
            a.website?.toLowerCase().includes(queryLower)
        );
    }
}
