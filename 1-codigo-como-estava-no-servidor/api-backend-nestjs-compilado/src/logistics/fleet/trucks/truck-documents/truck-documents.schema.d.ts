import { z } from 'zod';
import { TruckDocumentStatus } from './entities/fleet-truck-documents.entity';
export declare const createTruckDocumentSchema: z.ZodEffects<z.ZodObject<{
    truckId: z.ZodString;
    documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    issueDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
    expirationDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
    fileUrl: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    status: z.ZodNativeEnum<typeof TruckDocumentStatus>;
    statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    description?: string;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: string;
    documentNumber?: string;
    issueDate?: string;
    expirationDate?: string;
    fileUrl?: string;
}, {
    description?: unknown;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: unknown;
    documentNumber?: unknown;
    issueDate?: unknown;
    expirationDate?: unknown;
    fileUrl?: unknown;
}>, {
    description?: string;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: string;
    documentNumber?: string;
    issueDate?: string;
    expirationDate?: string;
    fileUrl?: string;
}, {
    description?: unknown;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: unknown;
    documentNumber?: unknown;
    issueDate?: unknown;
    expirationDate?: unknown;
    fileUrl?: unknown;
}>;
export declare const updateTruckDocumentSchema: z.ZodEffects<z.ZodObject<{
    truckId: z.ZodOptional<z.ZodString>;
    documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    issueDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
    expirationDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
    fileUrl: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof TruckDocumentStatus>>;
    statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    description?: string;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: string;
    documentNumber?: string;
    issueDate?: string;
    expirationDate?: string;
    fileUrl?: string;
}, {
    description?: unknown;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: unknown;
    documentNumber?: unknown;
    issueDate?: unknown;
    expirationDate?: unknown;
    fileUrl?: unknown;
}>, {
    description?: string;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: string;
    documentNumber?: string;
    issueDate?: string;
    expirationDate?: string;
    fileUrl?: string;
}, {
    description?: unknown;
    status?: TruckDocumentStatus;
    truckId?: string;
    statusReason?: unknown;
    documentNumber?: unknown;
    issueDate?: unknown;
    expirationDate?: unknown;
    fileUrl?: unknown;
}>;
export declare const truckDocumentPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    truckId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof TruckDocumentStatus>>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "status", "expirationDate"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    status?: TruckDocumentStatus;
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "status" | "expirationDate";
    sortOrder?: "asc" | "desc";
    truckId?: string;
}, {
    status?: TruckDocumentStatus;
    page?: unknown;
    limit?: unknown;
    sortBy?: "createdAt" | "status" | "expirationDate";
    sortOrder?: "asc" | "desc";
    truckId?: unknown;
}>;
export type CreateTruckDocumentInput = z.infer<typeof createTruckDocumentSchema>;
export type UpdateTruckDocumentInput = z.infer<typeof updateTruckDocumentSchema>;
export type TruckDocumentPaginationInput = z.infer<typeof truckDocumentPaginationSchema>;
export declare class CreateTruckDocumentDto {
    static schema: z.ZodEffects<z.ZodObject<{
        truckId: z.ZodString;
        documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        issueDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
        expirationDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
        fileUrl: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        status: z.ZodNativeEnum<typeof TruckDocumentStatus>;
        statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        description?: string;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: string;
        documentNumber?: string;
        issueDate?: string;
        expirationDate?: string;
        fileUrl?: string;
    }, {
        description?: unknown;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: unknown;
        documentNumber?: unknown;
        issueDate?: unknown;
        expirationDate?: unknown;
        fileUrl?: unknown;
    }>, {
        description?: string;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: string;
        documentNumber?: string;
        issueDate?: string;
        expirationDate?: string;
        fileUrl?: string;
    }, {
        description?: unknown;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: unknown;
        documentNumber?: unknown;
        issueDate?: unknown;
        expirationDate?: unknown;
        fileUrl?: unknown;
    }>;
}
export declare class UpdateTruckDocumentDto {
    static schema: z.ZodEffects<z.ZodObject<{
        truckId: z.ZodOptional<z.ZodString>;
        documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        issueDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
        expirationDate: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>>;
        fileUrl: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof TruckDocumentStatus>>;
        statusReason: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        description?: string;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: string;
        documentNumber?: string;
        issueDate?: string;
        expirationDate?: string;
        fileUrl?: string;
    }, {
        description?: unknown;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: unknown;
        documentNumber?: unknown;
        issueDate?: unknown;
        expirationDate?: unknown;
        fileUrl?: unknown;
    }>, {
        description?: string;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: string;
        documentNumber?: string;
        issueDate?: string;
        expirationDate?: string;
        fileUrl?: string;
    }, {
        description?: unknown;
        status?: TruckDocumentStatus;
        truckId?: string;
        statusReason?: unknown;
        documentNumber?: unknown;
        issueDate?: unknown;
        expirationDate?: unknown;
        fileUrl?: unknown;
    }>;
}
export declare class TruckDocumentPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        truckId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof TruckDocumentStatus>>;
        sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "status", "expirationDate"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        status?: TruckDocumentStatus;
        page?: number;
        limit?: number;
        sortBy?: "createdAt" | "status" | "expirationDate";
        sortOrder?: "asc" | "desc";
        truckId?: string;
    }, {
        status?: TruckDocumentStatus;
        page?: unknown;
        limit?: unknown;
        sortBy?: "createdAt" | "status" | "expirationDate";
        sortOrder?: "asc" | "desc";
        truckId?: unknown;
    }>;
}
