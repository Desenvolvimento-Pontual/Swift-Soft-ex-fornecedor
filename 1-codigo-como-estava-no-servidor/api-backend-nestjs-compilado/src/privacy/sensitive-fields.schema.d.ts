import { z } from 'zod';
export declare const createSensitiveFieldSchema: z.ZodObject<{
    entity: z.ZodString;
    field: z.ZodString;
    moduleName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    label: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    readRule: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    writeRule: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    active: z.ZodDefault<z.ZodBoolean>;
    companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    entity?: string;
    companyId?: string;
    field?: string;
    moduleName?: string;
    label?: string;
    description?: string;
    readRule?: string;
    writeRule?: string;
    active?: boolean;
}, {
    entity?: string;
    companyId?: string;
    field?: string;
    moduleName?: string;
    label?: string;
    description?: string;
    readRule?: string;
    writeRule?: string;
    active?: boolean;
}>;
export declare const updateSensitiveFieldSchema: z.ZodObject<{
    entity: z.ZodOptional<z.ZodString>;
    field: z.ZodOptional<z.ZodString>;
    moduleName: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    label: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    readRule: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    writeRule: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    active: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    companyId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
}, "strip", z.ZodTypeAny, {
    entity?: string;
    companyId?: string;
    field?: string;
    moduleName?: string;
    label?: string;
    description?: string;
    readRule?: string;
    writeRule?: string;
    active?: boolean;
}, {
    entity?: string;
    companyId?: string;
    field?: string;
    moduleName?: string;
    label?: string;
    description?: string;
    readRule?: string;
    writeRule?: string;
    active?: boolean;
}>;
export declare const sfPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "email", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
} & {
    entity: z.ZodOptional<z.ZodString>;
    companyId: z.ZodOptional<z.ZodString>;
    active: z.ZodOptional<z.ZodBoolean>;
    search: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    entity?: string;
    companyId?: string;
    active?: boolean;
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "email";
    sortOrder?: "asc" | "desc";
}, {
    entity?: string;
    companyId?: string;
    active?: boolean;
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt" | "email";
    sortOrder?: "asc" | "desc";
}>;
export declare const mapQuerySchema: z.ZodObject<{
    entity: z.ZodString;
    companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    entity?: string;
    companyId?: string;
}, {
    entity?: string;
    companyId?: string;
}>;
export declare class MapQueryDto {
    static schema: z.ZodObject<{
        entity: z.ZodString;
        companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        entity?: string;
        companyId?: string;
    }, {
        entity?: string;
        companyId?: string;
    }>;
}
export type CreateSensitiveFieldInput = z.infer<typeof createSensitiveFieldSchema>;
export type UpdateSensitiveFieldInput = z.infer<typeof updateSensitiveFieldSchema>;
export type SFPaginationInput = z.infer<typeof sfPaginationSchema>;
export declare class CreateSensitiveFieldDto {
    static schema: z.ZodObject<{
        entity: z.ZodString;
        field: z.ZodString;
        moduleName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        label: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        readRule: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        writeRule: z.ZodNullable<z.ZodOptional<z.ZodString>>;
        active: z.ZodDefault<z.ZodBoolean>;
        companyId: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        entity?: string;
        companyId?: string;
        field?: string;
        moduleName?: string;
        label?: string;
        description?: string;
        readRule?: string;
        writeRule?: string;
        active?: boolean;
    }, {
        entity?: string;
        companyId?: string;
        field?: string;
        moduleName?: string;
        label?: string;
        description?: string;
        readRule?: string;
        writeRule?: string;
        active?: boolean;
    }>;
}
export declare class UpdateSensitiveFieldDto {
    static schema: z.ZodObject<{
        entity: z.ZodOptional<z.ZodString>;
        field: z.ZodOptional<z.ZodString>;
        moduleName: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
        label: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
        readRule: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
        writeRule: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
        active: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
        companyId: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    }, "strip", z.ZodTypeAny, {
        entity?: string;
        companyId?: string;
        field?: string;
        moduleName?: string;
        label?: string;
        description?: string;
        readRule?: string;
        writeRule?: string;
        active?: boolean;
    }, {
        entity?: string;
        companyId?: string;
        field?: string;
        moduleName?: string;
        label?: string;
        description?: string;
        readRule?: string;
        writeRule?: string;
        active?: boolean;
    }>;
}
export declare class SFPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["name", "email", "createdAt"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    } & {
        entity: z.ZodOptional<z.ZodString>;
        companyId: z.ZodOptional<z.ZodString>;
        active: z.ZodOptional<z.ZodBoolean>;
        search: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        entity?: string;
        companyId?: string;
        active?: boolean;
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt" | "email";
        sortOrder?: "asc" | "desc";
    }, {
        entity?: string;
        companyId?: string;
        active?: boolean;
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt" | "email";
        sortOrder?: "asc" | "desc";
    }>;
}
export type MapQuery = z.infer<typeof mapQuerySchema>;
