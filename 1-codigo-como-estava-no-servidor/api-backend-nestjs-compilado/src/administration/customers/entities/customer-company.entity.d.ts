import { Customer } from './customer.entity';
import { Address } from './address.entity';
import { CompanyPersonLink } from './company-person-link.entity';
export declare enum AddressType {
    ALTERNATIVE = "A",
    PERSONAL = "P",
    COMMERCIAL = "C",
    DELIVERY = "E"
}
export declare class CustomerCompany {
    id: string;
    customerId: string;
    legalName: string;
    tradeName: string | null;
    cnpj: string;
    stateRegistration: string | null;
    municipalRegistration: string | null;
    email: string | null;
    phone: string | null;
    status: string | null;
    openingDate: Date | null;
    legalNature: string | null;
    size: string | null;
    mainActivity: string | null;
    secondaryActivities: string[] | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    customer?: Customer;
    addresses?: Address[];
    links?: CompanyPersonLink[];
}
