import { IRepository } from '../../shared/types/repository';
import { User } from './user.model';

export interface IUserRepository extends IRepository<User> {
    findByEmail(email: string, tenantId: string): Promise<User | null>;
    findByAzureAdId(azureAdId: string): Promise<User | null>;
}
