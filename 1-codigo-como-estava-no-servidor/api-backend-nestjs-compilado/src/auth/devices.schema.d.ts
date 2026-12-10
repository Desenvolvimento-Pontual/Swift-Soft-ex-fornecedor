import { z } from 'zod';
export declare const baseDeviceListSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortOrder?: "asc" | "desc";
}, {
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortOrder?: "asc" | "desc";
}>;
export declare const whitelistListSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
} & {
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "lastSeen", "userAgent", "ipSubnet"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "userAgent" | "ipSubnet" | "lastSeen";
    sortOrder?: "asc" | "desc";
}, {
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortBy?: "createdAt" | "userAgent" | "ipSubnet" | "lastSeen";
    sortOrder?: "asc" | "desc";
}>;
export declare const blacklistListSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    search: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
} & {
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "userAgent", "ipSubnet"]>>;
}, "strip", z.ZodTypeAny, {
    search?: string;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "userAgent" | "ipSubnet";
    sortOrder?: "asc" | "desc";
}, {
    search?: string;
    page?: unknown;
    limit?: unknown;
    sortBy?: "createdAt" | "userAgent" | "ipSubnet";
    sortOrder?: "asc" | "desc";
}>;
export type WhitelistListInput = z.infer<typeof whitelistListSchema>;
export type BlacklistListInput = z.infer<typeof blacklistListSchema>;
export declare class WhitelistListDto implements WhitelistListInput {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        search: z.ZodOptional<z.ZodString>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    } & {
        sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "lastSeen", "userAgent", "ipSubnet"]>>;
    }, "strip", z.ZodTypeAny, {
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "createdAt" | "userAgent" | "ipSubnet" | "lastSeen";
        sortOrder?: "asc" | "desc";
    }, {
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "createdAt" | "userAgent" | "ipSubnet" | "lastSeen";
        sortOrder?: "asc" | "desc";
    }>;
    page: number;
    limit: number;
    search?: string;
    sortOrder: 'asc' | 'desc';
    sortBy: 'createdAt' | 'lastSeen' | 'userAgent' | 'ipSubnet';
}
export declare class BlacklistListDto implements BlacklistListInput {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        search: z.ZodOptional<z.ZodString>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    } & {
        sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "userAgent", "ipSubnet"]>>;
    }, "strip", z.ZodTypeAny, {
        search?: string;
        page?: number;
        limit?: number;
        sortBy?: "createdAt" | "userAgent" | "ipSubnet";
        sortOrder?: "asc" | "desc";
    }, {
        search?: string;
        page?: unknown;
        limit?: unknown;
        sortBy?: "createdAt" | "userAgent" | "ipSubnet";
        sortOrder?: "asc" | "desc";
    }>;
    page: number;
    limit: number;
    search?: string;
    sortOrder: 'asc' | 'desc';
    sortBy: 'createdAt' | 'userAgent' | 'ipSubnet';
}
