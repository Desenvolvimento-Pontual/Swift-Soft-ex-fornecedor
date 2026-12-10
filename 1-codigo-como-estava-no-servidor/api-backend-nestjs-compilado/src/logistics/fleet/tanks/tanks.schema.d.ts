import { z } from 'zod';
import { FleetTankStatus } from './entities/fleet-tank.entity';
export declare const createTankSchema: z.ZodObject<{
    truckId: z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>;
    name: z.ZodEffects<z.ZodString, string, unknown>;
    identifier: z.ZodEffects<z.ZodString, string, unknown>;
    capacityLiters: z.ZodNumber;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTankStatus>>>, FleetTankStatus, unknown>;
    statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    status?: FleetTankStatus;
    capacityLiters?: number;
    truckId?: string;
    identifier?: string;
    statusReason?: string;
}, {
    name?: unknown;
    description?: unknown;
    status?: unknown;
    capacityLiters?: number;
    truckId?: unknown;
    identifier?: unknown;
    statusReason?: unknown;
}>;
export declare const updateTankSchema: z.ZodObject<{
    truckId: z.ZodEffects<z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodNull]>>, string, unknown>;
    name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    identifier: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    capacityLiters: z.ZodOptional<z.ZodNumber>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTankStatus>>>, FleetTankStatus, unknown>;
    statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    status?: FleetTankStatus;
    capacityLiters?: number;
    truckId?: string;
    identifier?: string;
    statusReason?: string;
}, {
    name?: unknown;
    description?: unknown;
    status?: unknown;
    capacityLiters?: number;
    truckId?: unknown;
    identifier?: unknown;
    statusReason?: unknown;
}>;
export declare const tankPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    truckId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "identifier", "createdAt", "status"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "status" | "identifier";
    sortOrder?: "asc" | "desc";
    truckId?: string;
}, {
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt" | "status" | "identifier";
    sortOrder?: "asc" | "desc";
    truckId?: unknown;
}>;
export type CreateTankInput = z.infer<typeof createTankSchema>;
export type UpdateTankInput = z.infer<typeof updateTankSchema>;
export type TankPaginationInput = z.infer<typeof tankPaginationSchema>;
export declare class CreateTankDto {
    static schema: z.ZodObject<{
        truckId: z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>;
        name: z.ZodEffects<z.ZodString, string, unknown>;
        identifier: z.ZodEffects<z.ZodString, string, unknown>;
        capacityLiters: z.ZodNumber;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTankStatus>>>, FleetTankStatus, unknown>;
        statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        status?: FleetTankStatus;
        capacityLiters?: number;
        truckId?: string;
        identifier?: string;
        statusReason?: string;
    }, {
        name?: unknown;
        description?: unknown;
        status?: unknown;
        capacityLiters?: number;
        truckId?: unknown;
        identifier?: unknown;
        statusReason?: unknown;
    }>;
}
export declare class UpdateTankDto {
    static schema: z.ZodObject<{
        truckId: z.ZodEffects<z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodNull]>>, string, unknown>;
        name: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        identifier: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        capacityLiters: z.ZodOptional<z.ZodNumber>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTankStatus>>>, FleetTankStatus, unknown>;
        statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        status?: FleetTankStatus;
        capacityLiters?: number;
        truckId?: string;
        identifier?: string;
        statusReason?: string;
    }, {
        name?: unknown;
        description?: unknown;
        status?: unknown;
        capacityLiters?: number;
        truckId?: unknown;
        identifier?: unknown;
        statusReason?: unknown;
    }>;
}
export declare class TankPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        truckId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["name", "identifier", "createdAt", "status"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt" | "status" | "identifier";
        sortOrder?: "asc" | "desc";
        truckId?: string;
    }, {
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt" | "status" | "identifier";
        sortOrder?: "asc" | "desc";
        truckId?: unknown;
    }>;
}
