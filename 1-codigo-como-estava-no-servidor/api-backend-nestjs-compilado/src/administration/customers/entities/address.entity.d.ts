import { CustomerPerson } from './customer-person.entity';
import { CustomerCompany } from './customer-company.entity';
import { AddressType } from './customer-company.entity';
export declare class Address {
    id: string;
    addressType: AddressType;
    label: string | null;
    isPrimary: boolean;
    street: string;
    number: string | null;
    complement: string | null;
    district: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    reference: string | null;
    personId: string | null;
    companyId: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    person?: CustomerPerson | null;
    company?: CustomerCompany | null;
}
