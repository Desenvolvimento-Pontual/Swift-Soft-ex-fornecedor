import { CustomerCompany } from './customer-company.entity';
import { CustomerPerson } from './customer-person.entity';
export declare class CompanyPersonLink {
    id: string;
    companyId: string;
    personId: string;
    role: string | null;
    isPrimary: boolean;
    isLegalRepresentative: boolean;
    startedOn: Date | null;
    endedOn: Date | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: CustomerCompany;
    person?: CustomerPerson;
}
