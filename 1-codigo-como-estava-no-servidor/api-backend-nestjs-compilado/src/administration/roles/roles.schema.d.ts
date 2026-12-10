import { z } from 'zod';
export declare const createRoleSchema: z.ZodObject<{
    name: z.ZodEffects<z.ZodString, string, unknown>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
}, {
    name?: unknown;
    description?: unknown;
}>;
export declare const updateRoleSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
}, {
    name?: unknown;
    description?: unknown;
}>;
export declare const rolePaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt";
    sortOrder?: "asc" | "desc";
}, {
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt";
    sortOrder?: "asc" | "desc";
}>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type RolePaginationInput = z.infer<typeof rolePaginationSchema>;
export declare class CreateRoleDto {
    static schema: z.ZodObject<{
        name: z.ZodEffects<z.ZodString, string, unknown>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
    }, {
        name?: unknown;
        description?: unknown;
    }>;
}
export declare class UpdateRoleDto {
    static schema: z.ZodObject<{
        name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
    }, {
        name?: unknown;
        description?: unknown;
    }>;
}
export declare class RolePaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        search: z.ZodOptional<z.ZodString>;
        sortBy: z.ZodDefault<z.ZodEnum<["name", "createdAt"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt";
        sortOrder?: "asc" | "desc";
    }, {
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt";
        sortOrder?: "asc" | "desc";
    }>;
}
