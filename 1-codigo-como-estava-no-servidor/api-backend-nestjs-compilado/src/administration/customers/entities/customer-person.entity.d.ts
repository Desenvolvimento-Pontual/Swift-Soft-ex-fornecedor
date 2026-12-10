import { Customer } from './customer.entity';
import { Address } from './address.entity';
import { CompanyPersonLink } from './company-person-link.entity';
export declare class CustomerPerson {
    id: string;
    customerId: string;
    fullName: string;
    cpf: string;
    rg: string | null;
    birthDate: Date | null;
    email: string | null;
    phone: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    customer?: Customer;
    addresses?: Address[];
    companyLinks?: CompanyPersonLink[];
}
