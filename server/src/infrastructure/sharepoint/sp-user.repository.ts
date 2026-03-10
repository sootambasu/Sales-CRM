import { BaseSharePointRepository } from './base-sp.repository';
import { ISharePointClient } from './sharepoint.client';
import { IUserRepository } from '../../modules/users/user.repository';
import { User } from '../../modules/users/user.model';
import { SP_LISTS } from '../../config/sharepoint.config';
import { fromSharePointItem, tenantFilter, toSPField } from './sharepoint.mapper';

export class SPUserRepository extends BaseSharePointRepository<User> implements IUserRepository {
    constructor(client: ISharePointClient) { super(client, SP_LISTS.Users); }

    async findByEmail(email: string, tenantId: string): Promise<User | null> {
        const results = await this.findByField('email', email, tenantId);
        return results[0] || null;
    }

    async findByAzureAdId(azureAdId: string): Promise<User | null> {
        const filter = `${toSPField('azureAdId')} eq '${azureAdId}' and ${toSPField('isDeleted')} eq false`;
        const items = await this.client.getListItems(SP_LISTS.Users, filter, undefined, 1);
        if (items.length === 0) return null;
        return fromSharePointItem<User>(items[0]);
    }
}
