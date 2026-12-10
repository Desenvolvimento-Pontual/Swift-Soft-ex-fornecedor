import { RolesService } from './roles.service';
import { CreateRoleDto, UpdateRoleDto, RolePaginationDto } from './roles.schema';
export declare class RolesController {
    private readonly rolesService;
    constructor(rolesService: RolesService);
    create(body: CreateRoleDto, requesterId: string): Promise<{
        message: string;
        data: import("./role.entity").Role[];
    }>;
    findAll(query: RolePaginationDto, requesterId: string): Promise<{
        message: string;
        data: import("./role.entity").Role[];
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
        data: import("./role.entity").Role;
    }>;
    update(id: string, body: UpdateRoleDto, requesterId: string): Promise<{
        message: string;
        data: import("./role.entity").Role;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    listUsers(id: string, requesterId: string): Promise<{
        message: string;
        data: import("../users/user.entity").User[];
    }>;
    listRoleRules(id: string, requesterId: string): Promise<{
        message: string;
        data: import("../rules/rule.entity").Rule[];
    }>;
    addRuleToRole(roleId: string, ruleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    removeRuleFromRole(roleId: string, ruleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    listDepartments(id: string, requesterId: string): Promise<{
        message: string;
        data: {
            id: any;
            name: any;
            description: any;
            createdAt: any;
            updatedAt: any;
        }[];
    }>;
    addDepartment(roleId: string, departmentId: string, requesterId: string): Promise<{
        message: string;
    }>;
    removeDepartment(roleId: string, departmentId: string, requesterId: string): Promise<{
        message: string;
    }>;
}
