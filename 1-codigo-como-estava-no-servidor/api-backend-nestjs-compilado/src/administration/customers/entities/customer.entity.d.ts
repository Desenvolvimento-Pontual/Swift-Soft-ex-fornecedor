import { CustomerPerson } from './customer-person.entity';
import { CustomerCompany } from './customer-company.entity';
import { CustomerBranch } from './customer-branch.entity';
export declare enum CustomerKind {
    PERSON = "PERSON",
    COMPANY = "COMPANY"
}
export declare class Customer {
    id: string;
    kind: CustomerKind;
    displayName: string;
    isActive: boolean;
    createdById: string | null;
    lastPurchaseDate: Date | null;
    avgVolumeLast90Days: number | null;
    avgVolumePrev90Days: number | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    person?: CustomerPerson;
    company?: CustomerCompany;
    branches?: CustomerBranch[];
    parentBranches?: CustomerBranch[];
}
