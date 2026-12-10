import { Request, Response } from 'express';
import { UsersService } from './users.service';
import { RolesService } from '../roles/roles.service';
import { AccountBlockService } from '../../auth/account-block.service';
import { I18nService } from 'nestjs-i18n';
import { StorageClientService } from '../../_common/storage-client/storage-client.service';
declare class CreateUserDto {
    static schema: import("zod").ZodObject<{
        name: import("zod").ZodString;
        email: import("zod").ZodString;
        password: import("zod").ZodEffects<import("zod").ZodEffects<import("zod").ZodEffects<import("zod").ZodEffects<import("zod").ZodString, string, string>, string, string>, string, string>, string, string>;
        phone: import("zod").ZodEffects<import("zod").ZodNullable<import("zod").ZodEffects<import("zod").ZodString, string, string>>, string, unknown>;
        cpf: import("zod").ZodEffects<import("zod").ZodNullable<import("zod").ZodString>, string, unknown>;
        birthdate: import("zod").ZodDate;
        roleId: import("zod").ZodString;
    }, "strip", import("zod").ZodTypeAny, {
        name?: string;
        roleId?: string;
        cpf?: string;
        birthdate?: Date;
        email?: string;
        password?: string;
        phone?: string;
    }, {
        name?: string;
        roleId?: string;
        cpf?: unknown;
        birthdate?: Date;
        email?: string;
        password?: string;
        phone?: unknown;
    }>;
}
declare class PaginationDto {
    static schema: import("zod").ZodObject<{
        page: import("zod").ZodEffects<import("zod").ZodDefault<import("zod").ZodNumber>, number, unknown>;
        limit: import("zod").ZodEffects<import("zod").ZodDefault<import("zod").ZodNumber>, number, unknown>;
        search: import("zod").ZodOptional<import("zod").ZodString>;
        sortBy: import("zod").ZodDefault<import("zod").ZodEnum<["name", "email", "createdAt"]>>;
        sortOrder: import("zod").ZodDefault<import("zod").ZodEnum<["asc", "desc"]>>;
    }, "strip", import("zod").ZodTypeAny, {
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt" | "email";
        sortOrder?: "asc" | "desc";
    }, {
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt" | "email";
        sortOrder?: "asc" | "desc";
    }>;
}
declare class AddExtraRuleDto {
    static schema: import("zod").ZodObject<{
        ruleId: import("zod").ZodString;
        source: import("zod").ZodDefault<import("zod").ZodEnum<["manual", "payment"]>>;
        expiresAt: import("zod").ZodOptional<import("zod").ZodEffects<import("zod").ZodOptional<import("zod").ZodNullable<import("zod").ZodDate>>, Date, unknown>>;
    }, "strip", import("zod").ZodTypeAny, {
        ruleId?: string;
        source?: "manual" | "payment";
        expiresAt?: Date;
    }, {
        ruleId?: string;
        source?: "manual" | "payment";
        expiresAt?: unknown;
    }>;
}
declare class UpdateExtraRuleDto {
    static schema: import("zod").ZodObject<{
        source: import("zod").ZodOptional<import("zod").ZodEnum<["manual", "payment"]>>;
        expiresAt: import("zod").ZodOptional<import("zod").ZodEffects<import("zod").ZodOptional<import("zod").ZodNullable<import("zod").ZodDate>>, Date, unknown>>;
    }, "strip", import("zod").ZodTypeAny, {
        source?: "manual" | "payment";
        expiresAt?: Date;
    }, {
        source?: "manual" | "payment";
        expiresAt?: unknown;
    }>;
}
export declare class UsersController {
    private readonly usersService;
    private readonly rolesService;
    private readonly blocks;
    private readonly i18n;
    private readonly storage;
    constructor(usersService: UsersService, rolesService: RolesService, blocks: AccountBlockService, i18n: I18nService, storage: StorageClientService);
    create(avatar: any, body: CreateUserDto, currentUserId: string): Promise<{
        message: string;
        data: import("./user.entity").User;
    }>;
    findAll(query: PaginationDto, requesterId: string): Promise<{
        message: string;
        data: any[];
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
        data: any;
    }>;
    getMyProfile(requesterId: string): Promise<{
        message: string;
        data: any;
    }>;
    getMyExtraRules(userId: string): Promise<{
        message: string;
        data: any[];
    }>;
    update(id: string, avatar: any, raw: any, requesterId: string): Promise<{
        data: import("./user.entity").User;
        warning: string;
        message: string;
    }>;
    remove(id: string, requesterId: string): Promise<{
        message: string;
        warning: string;
    } | {
        message: string;
        warning?: undefined;
    }>;
    listUserCustomers(id: string): Promise<{
        data: import("../customers/entities").Customer[];
    }>;
    addUserCustomer(id: string, body: {
        customerId: string;
    }): Promise<{
        message: string;
    }>;
    removeUserCustomer(id: string, customerId: string): Promise<{
        message: string;
    }>;
    getUserRole(id: string): Promise<{
        message: string;
        data: import("../roles/role.entity").Role;
    }>;
    getUserExtraRules(id: string, requesterId: string): Promise<{
        message: string;
        data: any[];
    }>;
    addUserExtraRule(id: string, body: AddExtraRuleDto, requesterId: string): Promise<{
        message: string;
    }>;
    updateUserExtraRule(id: string, ruleId: string, body: UpdateExtraRuleDto, requesterId: string): Promise<{
        message: string;
    }>;
    removeUserExtraRule(id: string, ruleId: string, requesterId: string): Promise<{
        message: string;
    }>;
    setRole(id: string, roleId: string, requesterId: string): Promise<{
        message: string;
        warning: string;
    } | {
        message: string;
        warning?: undefined;
    }>;
    clearRole(id: string, requesterId: string): Promise<{
        message: string;
        warning: string;
    } | {
        message: string;
        warning?: undefined;
    }>;
    blockUser(id: string, adminId: string, body: {
        reason?: string;
        until?: string | null;
    }): Promise<{
        message: string;
        data?: undefined;
    } | {
        message: string;
        data: {
            blockedAt: string;
            blockedBy: string;
            reason: string;
            until: string;
            userId: string;
        };
    }>;
    unblockUser(id: string): Promise<{
        message: string;
    }>;
    updateAvatar(id: string, avatar: any): Promise<{
        message: string;
        data: {
            avatarFileId: any;
            avatarStream: any;
        };
    }>;
    streamAvatar(id: string, download: string, version: string | undefined, req: Request, res: Response): Promise<void | Response<any, Record<string, any>>>;
}
export {};
