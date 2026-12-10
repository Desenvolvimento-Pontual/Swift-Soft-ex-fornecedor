import { Repository } from 'typeorm';
import { I18nService } from 'nestjs-i18n';
import { Department } from './department.entity';
import { DepartmentRole } from './department-role.entity';
import { User } from '../users/user.entity';
import { Company } from '../company/company.entity';
import { Role } from '../roles/role.entity';
import { CreateDepartmentInput, UpdateDepartmentInput, DepartmentPaginationInput } from './departments.schema';
export declare class DepartmentsService {
    private departmentRepo;
    private departmentRoleRepo;
    private userRepo;
    private companyRepo;
    private roleRepo;
    private i18n;
    constructor(departmentRepo: Repository<Department>, departmentRoleRepo: Repository<DepartmentRole>, userRepo: Repository<User>, companyRepo: Repository<Company>, roleRepo: Repository<Role>, i18n: I18nService);
    private getLang;
    private requesterCompanyId;
    create(data: CreateDepartmentInput, requesterId: string): Promise<{
        message: string;
        data: Department;
    }>;
    list(q: DepartmentPaginationInput, requesterId: string): Promise<{
        message: string;
        data: Department[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
        };
    }>;
    findOne(id: string, requesterId: string): Promise<{
        message: string;
        data: {
            id: string;
            companyId: string;
            name: string;
            signatureUserId: string;
            description: string;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date;
            company: {
                id: string;
                name: string;
                tradeName: string;
                cnpj: string;
                email: string;
                phone: string;
                website: string;
                signatureUserId: string;
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date;
            };
            signatureUser: {
                id: string;
                name: string;
                email: string;
                avatarFileId: string;
                role: {
                    id: string;
                    name: string;
                    description: string;
                };
            };
        };
    }>;
    update(id: string, data: UpdateDepartmentInput, requesterId: string): Promise<{
        message: string;
        data: Department;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    addRole(deptId: string, roleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    removeRole(deptId: string, roleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    listRoles(deptId: string, requesterId: string): Promise<{
        message: string;
        data: Role[];
    }>;
}
