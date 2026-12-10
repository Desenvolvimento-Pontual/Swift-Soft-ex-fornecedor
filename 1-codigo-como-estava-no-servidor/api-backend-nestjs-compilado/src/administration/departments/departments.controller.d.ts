import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto, UpdateDepartmentDto, DeptPaginationDto } from './departments.schema';
export declare class DepartmentsController {
    private readonly departmentsService;
    constructor(departmentsService: DepartmentsService);
    create(body: CreateDepartmentDto, requesterId: string): Promise<{
        message: string;
        data: import("./department.entity").Department;
    }>;
    findAll(query: DeptPaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./department.entity").Department[];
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
    update(id: string, body: UpdateDepartmentDto, requesterId: string): Promise<{
        message: string;
        data: import("./department.entity").Department;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    addRole(id: string, roleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    removeRole(id: string, roleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    listRoles(id: string, requesterId: string): Promise<{
        message: string;
        data: import("../roles/role.entity").Role[];
    }>;
}
