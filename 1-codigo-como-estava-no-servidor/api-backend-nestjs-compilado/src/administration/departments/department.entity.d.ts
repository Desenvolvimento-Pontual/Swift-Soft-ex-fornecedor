import { Company } from '../company/company.entity';
import { DepartmentRole } from './department-role.entity';
import { User } from '../users/user.entity';
export declare class Department {
    id: string;
    companyId: string;
    name: string;
    signatureUserId: string | null;
    signatureUser?: User | null;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    roles?: DepartmentRole[];
}
