import { Repository } from 'typeorm';
import { RedisService } from '../../_common/redis/redis.service';
import { I18nService } from 'nestjs-i18n';
import { Role } from './role.entity';
import { User } from '../users/user.entity';
import { Company } from '../company/company.entity';
import { Rule } from '../rules/rule.entity';
import { UserRule } from '../users/user-rule.entity';
import { RoleRule } from './role-rule.entity';
import { DepartmentRole } from '../departments/department-role.entity';
import { Department } from '../departments/department.entity';
import { CreateRoleInput, UpdateRoleInput, RolePaginationInput } from './roles.schema';
export declare class RolesService {
    private roleRepo;
    private userRepo;
    private companyRepo;
    private ruleRepo;
    private userRuleRepo;
    private roleRuleRepo;
    private departmentRoleRepo;
    private departmentRepo;
    private redis;
    private i18n;
    constructor(roleRepo: Repository<Role>, userRepo: Repository<User>, companyRepo: Repository<Company>, ruleRepo: Repository<Rule>, userRuleRepo: Repository<UserRule>, roleRuleRepo: Repository<RoleRule>, departmentRoleRepo: Repository<DepartmentRole>, departmentRepo: Repository<Department>, redis: RedisService, i18n: I18nService);
    private readonly ADMIN_ROLE_NAME;
    private getLang;
    private countAdminsInCompany;
    private requesterCompanyId;
    private requireUserInCompanyOrThrow;
    listUserExtraRules(userId: string, requesterId: string): Promise<{
        message: string;
        data: any[];
    }>;
    addRuleToUser(userId: string, ruleId: string, requesterId: string, opts?: {
        source?: 'manual' | 'payment';
        expiresAt?: Date | null;
    }): Promise<{
        message: string;
    }>;
    removeRuleFromUser(userId: string, ruleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    updateRuleForUser(userId: string, ruleId: string, requesterId: string, opts: {
        source?: 'manual' | 'payment';
        expiresAt?: Date | null;
    }): Promise<{
        message: string;
    }>;
    create(data: CreateRoleInput, requesterId: string): Promise<{
        message: string;
        data: Role[];
    }>;
    list(q: RolePaginationInput, requesterId: string): Promise<{
        message: string;
        data: Role[];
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
        data: Role;
    }>;
    update(id: string, data: UpdateRoleInput, requesterId: string): Promise<{
        message: string;
        data: Role;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
    }>;
    listUsers(roleId: string, requesterId: string): Promise<{
        message: string;
        data: User[];
    }>;
    setUserRole(userId: string, roleId: string, requesterId: string): Promise<{
        message: string;
        warning: string;
    } | {
        message: string;
        warning?: undefined;
    }>;
    clearUserRole(userId: string, requesterId: string): Promise<{
        message: string;
        warning: string;
    } | {
        message: string;
        warning?: undefined;
    }>;
    getUserRole(userId: string): Promise<{
        message: string;
        data: Role;
    }>;
    listRoleRules(roleId: string, requesterId: string): Promise<{
        message: string;
        data: Rule[];
    }>;
    addRuleToRole(roleId: string, ruleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    removeRuleFromRole(roleId: string, ruleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    getUserRules(userId: string): Promise<string[]>;
    listDepartments(roleId: string, requesterId: string): Promise<{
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
