import { Department } from './department.entity';
import { Role } from '../roles/role.entity';
export declare class DepartmentRole {
    departmentId: string;
    roleId: string;
    createdAt: Date;
    department?: Department;
    role?: Role;
}
