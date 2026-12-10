import { z } from 'zod';
export declare const createDepartmentSchema: z.ZodObject<{
    name: z.ZodEffects<z.ZodString, string, unknown>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    signatureUserId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    signatureUserId?: string;
}, {
    name?: unknown;
    description?: unknown;
    signatureUserId?: unknown;
}>;
export declare const updateDepartmentSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    signatureUserId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    signatureUserId?: string;
}, {
    name?: unknown;
    description?: unknown;
    signatureUserId?: unknown;
}>;
export declare const departmentPaginationSchema: z.ZodObject<{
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
export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
export type DepartmentPaginationInput = z.infer<typeof departmentPaginationSchema>;
export declare class CreateDepartmentDto {
    static schema: z.ZodObject<{
        name: z.ZodEffects<z.ZodString, string, unknown>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        signatureUserId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        signatureUserId?: string;
    }, {
        name?: unknown;
        description?: unknown;
        signatureUserId?: unknown;
    }>;
}
export declare class UpdateDepartmentDto {
    static schema: z.ZodObject<{
        name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        signatureUserId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        signatureUserId?: string;
    }, {
        name?: unknown;
        description?: unknown;
        signatureUserId?: unknown;
    }>;
}
export declare class DeptPaginationDto {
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
