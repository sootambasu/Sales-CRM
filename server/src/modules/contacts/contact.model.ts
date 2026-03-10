import { BaseEntity } from '../../shared/types/common';

export interface Contact extends BaseEntity {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    title: string;
    accountId: string;
    isPrimary: boolean;
}
