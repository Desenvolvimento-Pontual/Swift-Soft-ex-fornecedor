import { z } from 'zod';
import { FleetCarrierStatus } from './entities/fleet-carrier.entity';
export declare const createCarrierSchema: z.ZodObject<{
    razaoSocial: z.ZodString;
    cnpj: z.ZodString;
    rntrc: z.ZodString;
    status: z.ZodDefault<z.ZodNativeEnum<typeof FleetCarrierStatus>>;
    contractStartDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    contractEndDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    contactInfo: z.ZodOptional<z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    description?: string;
    cnpj?: string;
    status?: FleetCarrierStatus;
    rntrc?: string;
    razaoSocial?: string;
    contractStartDate?: string;
    contractEndDate?: string;
    contactInfo?: Record<string, unknown>;
}, {
    description?: unknown;
    cnpj?: string;
    status?: FleetCarrierStatus;
    rntrc?: string;
    razaoSocial?: string;
    contractStartDate?: unknown;
    contractEndDate?: unknown;
    contactInfo?: Record<string, unknown>;
}>;
export declare const updateCarrierSchema: z.ZodObject<{
    razaoSocial: z.ZodOptional<z.ZodString>;
    cnpj: z.ZodOptional<z.ZodString>;
    rntrc: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof FleetCarrierStatus>>;
    contractStartDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    contractEndDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    contactInfo: z.ZodOptional<z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    description?: string;
    cnpj?: string;
    status?: FleetCarrierStatus;
    rntrc?: string;
    razaoSocial?: string;
    contractStartDate?: string;
    contractEndDate?: string;
    contactInfo?: Record<string, unknown>;
}, {
    description?: unknown;
    cnpj?: string;
    status?: FleetCarrierStatus;
    rntrc?: string;
    razaoSocial?: string;
    contractStartDate?: unknown;
    contractEndDate?: unknown;
    contactInfo?: Record<string, unknown>;
}>;
export declare const carrierPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    razaoSocial: z.ZodOptional<z.ZodString>;
    cnpj: z.ZodOptional<z.ZodString>;
    rntrc: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof FleetCarrierStatus>>;
    sortBy: z.ZodDefault<z.ZodEnum<["razaoSocial", "createdAt", "status"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    cnpj?: string;
    status?: FleetCarrierStatus;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "status" | "razaoSocial";
    sortOrder?: "asc" | "desc";
    rntrc?: string;
    razaoSocial?: string;
}, {
    cnpj?: string;
    status?: FleetCarrierStatus;
    page?: unknown;
    limit?: unknown;
    sortBy?: "createdAt" | "status" | "razaoSocial";
    sortOrder?: "asc" | "desc";
    rntrc?: string;
    razaoSocial?: string;
}>;
export type CreateCarrierInput = z.infer<typeof createCarrierSchema>;
export type UpdateCarrierInput = z.infer<typeof updateCarrierSchema>;
export type CarrierPaginationInput = z.infer<typeof carrierPaginationSchema>;
export declare class CreateCarrierDto {
    static schema: z.ZodObject<{
        razaoSocial: z.ZodString;
        cnpj: z.ZodString;
        rntrc: z.ZodString;
        status: z.ZodDefault<z.ZodNativeEnum<typeof FleetCarrierStatus>>;
        contractStartDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        contractEndDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        contactInfo: z.ZodOptional<z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        description?: string;
        cnpj?: string;
        status?: FleetCarrierStatus;
        rntrc?: string;
        razaoSocial?: string;
        contractStartDate?: string;
        contractEndDate?: string;
        contactInfo?: Record<string, unknown>;
    }, {
        description?: unknown;
        cnpj?: string;
        status?: FleetCarrierStatus;
        rntrc?: string;
        razaoSocial?: string;
        contractStartDate?: unknown;
        contractEndDate?: unknown;
        contactInfo?: Record<string, unknown>;
    }>;
}
export declare class UpdateCarrierDto {
    static schema: z.ZodObject<{
        razaoSocial: z.ZodOptional<z.ZodString>;
        cnpj: z.ZodOptional<z.ZodString>;
        rntrc: z.ZodOptional<z.ZodString>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof FleetCarrierStatus>>;
        contractStartDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        contractEndDate: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        contactInfo: z.ZodOptional<z.ZodNullable<z.ZodRecord<z.ZodString, z.ZodUnknown>>>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        description?: string;
        cnpj?: string;
        status?: FleetCarrierStatus;
        rntrc?: string;
        razaoSocial?: string;
        contractStartDate?: string;
        contractEndDate?: string;
        contactInfo?: Record<string, unknown>;
    }, {
        description?: unknown;
        cnpj?: string;
        status?: FleetCarrierStatus;
        rntrc?: string;
        razaoSocial?: string;
        contractStartDate?: unknown;
        contractEndDate?: unknown;
        contactInfo?: Record<string, unknown>;
    }>;
}
export declare class CarrierPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        razaoSocial: z.ZodOptional<z.ZodString>;
        cnpj: z.ZodOptional<z.ZodString>;
        rntrc: z.ZodOptional<z.ZodString>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof FleetCarrierStatus>>;
        sortBy: z.ZodDefault<z.ZodEnum<["razaoSocial", "createdAt", "status"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        cnpj?: string;
        status?: FleetCarrierStatus;
        page?: number;
        limit?: number;
        sortBy?: "createdAt" | "status" | "razaoSocial";
        sortOrder?: "asc" | "desc";
        rntrc?: string;
        razaoSocial?: string;
    }, {
        cnpj?: string;
        status?: FleetCarrierStatus;
        page?: unknown;
        limit?: unknown;
        sortBy?: "createdAt" | "status" | "razaoSocial";
        sortOrder?: "asc" | "desc";
        rntrc?: string;
        razaoSocial?: string;
    }>;
}
