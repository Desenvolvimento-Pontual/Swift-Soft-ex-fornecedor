import { z } from 'zod';
import { FleetTruckStatus } from './entities/fleet_truck.entity';
export declare const createTruckSchema: z.ZodEffects<z.ZodObject<{
    nome: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    placa: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    descricao: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTruckStatus>>>, FleetTruckStatus, unknown>;
    statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    driverUserId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    fleetId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    status?: FleetTruckStatus;
    statusReason?: string;
    fleetId?: string;
    driverUserId?: string;
    nome?: string;
    placa?: string;
    descricao?: string;
}, {
    status?: unknown;
    statusReason?: unknown;
    fleetId?: string;
    driverUserId?: string;
    nome?: unknown;
    placa?: unknown;
    descricao?: unknown;
}>, {
    status?: FleetTruckStatus;
    statusReason?: string;
    fleetId?: string;
    driverUserId?: string;
    nome?: string;
    placa?: string;
    descricao?: string;
}, unknown>;
export declare const updateTruckSchema: z.ZodEffects<z.ZodObject<{
    nome: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    placa: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    descricao: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTruckStatus>>>, FleetTruckStatus, unknown>;
    statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    driverUserId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    fleetId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    status?: FleetTruckStatus;
    statusReason?: string;
    fleetId?: string;
    driverUserId?: string;
    nome?: string;
    placa?: string;
    descricao?: string;
}, {
    status?: unknown;
    statusReason?: unknown;
    fleetId?: string;
    driverUserId?: string;
    nome?: unknown;
    placa?: unknown;
    descricao?: unknown;
}>, {
    status?: FleetTruckStatus;
    statusReason?: string;
    fleetId?: string;
    driverUserId?: string;
    nome?: string;
    placa?: string;
    descricao?: string;
}, unknown>;
export declare const truckPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    nome: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    name: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["name", "createdAt", "status"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "status";
    sortOrder?: "asc" | "desc";
    nome?: string;
}, {
    name?: unknown;
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt" | "status";
    sortOrder?: "asc" | "desc";
    nome?: unknown;
}>;
export type CreateTruckInput = z.infer<typeof createTruckSchema>;
export type UpdateTruckInput = z.infer<typeof updateTruckSchema>;
export type TruckPaginationInput = z.infer<typeof truckPaginationSchema>;
export declare class CreateTruckDto {
    static schema: z.ZodEffects<z.ZodObject<{
        nome: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        placa: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        descricao: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTruckStatus>>>, FleetTruckStatus, unknown>;
        statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        driverUserId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        fleetId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        status?: FleetTruckStatus;
        statusReason?: string;
        fleetId?: string;
        driverUserId?: string;
        nome?: string;
        placa?: string;
        descricao?: string;
    }, {
        status?: unknown;
        statusReason?: unknown;
        fleetId?: string;
        driverUserId?: string;
        nome?: unknown;
        placa?: unknown;
        descricao?: unknown;
    }>, {
        status?: FleetTruckStatus;
        statusReason?: string;
        fleetId?: string;
        driverUserId?: string;
        nome?: string;
        placa?: string;
        descricao?: string;
    }, unknown>;
}
export declare class UpdateTruckDto {
    static schema: z.ZodEffects<z.ZodObject<{
        nome: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        placa: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        descricao: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        status: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodNativeEnum<typeof FleetTruckStatus>>>, FleetTruckStatus, unknown>;
        statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        driverUserId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        fleetId: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        status?: FleetTruckStatus;
        statusReason?: string;
        fleetId?: string;
        driverUserId?: string;
        nome?: string;
        placa?: string;
        descricao?: string;
    }, {
        status?: unknown;
        statusReason?: unknown;
        fleetId?: string;
        driverUserId?: string;
        nome?: unknown;
        placa?: unknown;
        descricao?: unknown;
    }>, {
        status?: FleetTruckStatus;
        statusReason?: string;
        fleetId?: string;
        driverUserId?: string;
        nome?: string;
        placa?: string;
        descricao?: string;
    }, unknown>;
}
export declare class TruckPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        nome: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        name: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["name", "createdAt", "status"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt" | "status";
        sortOrder?: "asc" | "desc";
        nome?: string;
    }, {
        name?: unknown;
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt" | "status";
        sortOrder?: "asc" | "desc";
        nome?: unknown;
    }>;
}
