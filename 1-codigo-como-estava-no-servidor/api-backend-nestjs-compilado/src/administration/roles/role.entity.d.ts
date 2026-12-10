import { Company } from '../company/company.entity';
import { DepartmentRole } from '../departments/department-role.entity';
import { User } from '../users/user.entity';
import { RoleRule } from './role-rule.entity';
export declare class Role {
    id: string;
    companyId: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
    company?: Company;
    departments?: DepartmentRole[];
    users?: User[];
    rules?: RoleRule[];
}
