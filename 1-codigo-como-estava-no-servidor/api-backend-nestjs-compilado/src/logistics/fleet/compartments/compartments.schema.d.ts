import { z } from 'zod';
export declare const createCompartmentSchema: z.ZodObject<{
    tankId: z.ZodString;
    sequence: z.ZodNumber;
    name: z.ZodEffects<z.ZodString, string, unknown>;
    capacityLiters: z.ZodNumber;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    tankId?: string;
    sequence?: number;
    capacityLiters?: number;
}, {
    name?: unknown;
    description?: unknown;
    tankId?: string;
    sequence?: number;
    capacityLiters?: number;
}>;
export declare const updateCompartmentSchema: z.ZodObject<{
    sequence: z.ZodOptional<z.ZodNumber>;
    name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    capacityLiters: z.ZodOptional<z.ZodNumber>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    sequence?: number;
    capacityLiters?: number;
}, {
    name?: unknown;
    description?: unknown;
    sequence?: number;
    capacityLiters?: number;
}>;
export declare const compartmentPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    tankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["sequence", "name", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "sequence";
    sortOrder?: "asc" | "desc";
    tankId?: string;
}, {
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt" | "sequence";
    sortOrder?: "asc" | "desc";
    tankId?: unknown;
}>;
export type CreateCompartmentInput = z.infer<typeof createCompartmentSchema>;
export type UpdateCompartmentInput = z.infer<typeof updateCompartmentSchema>;
export type CompartmentPaginationInput = z.infer<typeof compartmentPaginationSchema>;
export declare class CreateCompartmentDto {
    static schema: z.ZodObject<{
        tankId: z.ZodString;
        sequence: z.ZodNumber;
        name: z.ZodEffects<z.ZodString, string, unknown>;
        capacityLiters: z.ZodNumber;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        tankId?: string;
        sequence?: number;
        capacityLiters?: number;
    }, {
        name?: unknown;
        description?: unknown;
        tankId?: string;
        sequence?: number;
        capacityLiters?: number;
    }>;
}
export declare class UpdateCompartmentDto {
    static schema: z.ZodObject<{
        sequence: z.ZodOptional<z.ZodNumber>;
        name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        capacityLiters: z.ZodOptional<z.ZodNumber>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        sequence?: number;
        capacityLiters?: number;
    }, {
        name?: unknown;
        description?: unknown;
        sequence?: number;
        capacityLiters?: number;
    }>;
}
export declare class CompartmentPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        tankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["sequence", "name", "createdAt"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt" | "sequence";
        sortOrder?: "asc" | "desc";
        tankId?: string;
    }, {
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt" | "sequence";
        sortOrder?: "asc" | "desc";
        tankId?: unknown;
    }>;
}
