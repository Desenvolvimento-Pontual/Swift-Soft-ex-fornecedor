import { z } from 'zod';
import { FleetStatus, FleetType } from './entities/fleet.entity';
export declare const createFleetSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodString;
    type: z.ZodNativeEnum<typeof FleetType>;
    carrierId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    status: z.ZodDefault<z.ZodNativeEnum<typeof FleetStatus>>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    type?: FleetType;
    description?: string;
    status?: FleetStatus;
    carrierId?: string;
}, {
    name?: string;
    type?: FleetType;
    description?: unknown;
    status?: FleetStatus;
    carrierId?: unknown;
}>, {
    name?: string;
    type?: FleetType;
    description?: string;
    status?: FleetStatus;
    carrierId?: string;
}, {
    name?: string;
    type?: FleetType;
    description?: unknown;
    status?: FleetStatus;
    carrierId?: unknown;
}>;
export declare const updateFleetSchema: z.ZodEffects<z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodNativeEnum<typeof FleetType>>;
    carrierId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof FleetStatus>>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    type?: FleetType;
    description?: string;
    status?: FleetStatus;
    carrierId?: string;
}, {
    name?: string;
    type?: FleetType;
    description?: unknown;
    status?: FleetStatus;
    carrierId?: unknown;
}>, {
    name?: string;
    type?: FleetType;
    description?: string;
    status?: FleetStatus;
    carrierId?: string;
}, {
    name?: string;
    type?: FleetType;
    description?: unknown;
    status?: FleetStatus;
    carrierId?: unknown;
}>;
export declare const fleetPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    name: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodNativeEnum<typeof FleetType>>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof FleetStatus>>;
    carrierId: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "createdAt", "status", "type"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    type?: FleetType;
    status?: FleetStatus;
    page?: number;
    limit?: number;
    sortBy?: "name" | "type" | "createdAt" | "status";
    sortOrder?: "asc" | "desc";
    carrierId?: string;
}, {
    name?: string;
    type?: FleetType;
    status?: FleetStatus;
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "type" | "createdAt" | "status";
    sortOrder?: "asc" | "desc";
    carrierId?: string;
}>;
export type CreateFleetInput = z.infer<typeof createFleetSchema>;
export type UpdateFleetInput = z.infer<typeof updateFleetSchema>;
export type FleetPaginationInput = z.infer<typeof fleetPaginationSchema>;
export declare class CreateFleetDto {
    static schema: z.ZodEffects<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodNativeEnum<typeof FleetType>;
        carrierId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        status: z.ZodDefault<z.ZodNativeEnum<typeof FleetStatus>>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        type?: FleetType;
        description?: string;
        status?: FleetStatus;
        carrierId?: string;
    }, {
        name?: string;
        type?: FleetType;
        description?: unknown;
        status?: FleetStatus;
        carrierId?: unknown;
    }>, {
        name?: string;
        type?: FleetType;
        description?: string;
        status?: FleetStatus;
        carrierId?: string;
    }, {
        name?: string;
        type?: FleetType;
        description?: unknown;
        status?: FleetStatus;
        carrierId?: unknown;
    }>;
}
export declare class UpdateFleetDto {
    static schema: z.ZodEffects<z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        type: z.ZodOptional<z.ZodNativeEnum<typeof FleetType>>;
        carrierId: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof FleetStatus>>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        type?: FleetType;
        description?: string;
        status?: FleetStatus;
        carrierId?: string;
    }, {
        name?: string;
        type?: FleetType;
        description?: unknown;
        status?: FleetStatus;
        carrierId?: unknown;
    }>, {
        name?: string;
        type?: FleetType;
        description?: string;
        status?: FleetStatus;
        carrierId?: string;
    }, {
        name?: string;
        type?: FleetType;
        description?: unknown;
        status?: FleetStatus;
        carrierId?: unknown;
    }>;
}
export declare class FleetPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        name: z.ZodOptional<z.ZodString>;
        type: z.ZodOptional<z.ZodNativeEnum<typeof FleetType>>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof FleetStatus>>;
        carrierId: z.ZodOptional<z.ZodString>;
        sortBy: z.ZodDefault<z.ZodEnum<["name", "createdAt", "status", "type"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        type?: FleetType;
        status?: FleetStatus;
        page?: number;
        limit?: number;
        sortBy?: "name" | "type" | "createdAt" | "status";
        sortOrder?: "asc" | "desc";
        carrierId?: string;
    }, {
        name?: string;
        type?: FleetType;
        status?: FleetStatus;
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "type" | "createdAt" | "status";
        sortOrder?: "asc" | "desc";
        carrierId?: string;
    }>;
}
