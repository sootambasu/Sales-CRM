import { IRepository } from '../../shared/types/repository';
import { Tenant } from './tenant.model';

export interface ITenantRepository extends IRepository<Tenant> {
    findBySlug(slug: string): Promise<Tenant | null>;
}
