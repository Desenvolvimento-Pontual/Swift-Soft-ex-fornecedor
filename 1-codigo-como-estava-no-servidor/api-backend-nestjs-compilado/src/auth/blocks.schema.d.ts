import { z } from 'zod';
export declare const blocksListSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
} & {
    sortBy: z.ZodDefault<z.ZodEnum<["blockedAt", "until", "email", "userName"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "email" | "until" | "blockedAt" | "userName";
    sortOrder?: "asc" | "desc";
}, {
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortBy?: "email" | "until" | "blockedAt" | "userName";
    sortOrder?: "asc" | "desc";
}>;
export type BlocksListInput = z.infer<typeof blocksListSchema>;
export declare class BlocksListDto implements BlocksListInput {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        search: z.ZodOptional<z.ZodString>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    } & {
        sortBy: z.ZodDefault<z.ZodEnum<["blockedAt", "until", "email", "userName"]>>;
    }, "strip", z.ZodTypeAny, {
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "email" | "until" | "blockedAt" | "userName";
        sortOrder?: "asc" | "desc";
    }, {
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "email" | "until" | "blockedAt" | "userName";
        sortOrder?: "asc" | "desc";
    }>;
    page: number;
    limit: number;
    search?: string;
    sortOrder: 'asc' | 'desc';
    sortBy: 'blockedAt' | 'until' | 'email' | 'userName';
}
export declare const blocksHistoryListSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
} & {
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "action"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "action";
    sortOrder?: "asc" | "desc";
}, {
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortBy?: "createdAt" | "action";
    sortOrder?: "asc" | "desc";
}>;
export type BlocksHistoryListInput = z.infer<typeof blocksHistoryListSchema>;
export declare class BlocksHistoryListDto implements BlocksHistoryListInput {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        search: z.ZodOptional<z.ZodString>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    } & {
        sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "action"]>>;
    }, "strip", z.ZodTypeAny, {
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "createdAt" | "action";
        sortOrder?: "asc" | "desc";
    }, {
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "createdAt" | "action";
        sortOrder?: "asc" | "desc";
    }>;
    page: number;
    limit: number;
    search?: string;
    sortOrder: 'asc' | 'desc';
    sortBy: 'createdAt' | 'action';
}
