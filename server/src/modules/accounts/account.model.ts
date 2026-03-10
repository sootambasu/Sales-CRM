import { BaseEntity, AccountType } from '../../shared/types/common';

export interface Account extends BaseEntity {
    name: string;
    industry: string;
    website: string;
    phone: string;
    address: string;
    ownerId: string;
    annualRevenue: number;
    employeeCount: number;
    type: AccountType;
}
