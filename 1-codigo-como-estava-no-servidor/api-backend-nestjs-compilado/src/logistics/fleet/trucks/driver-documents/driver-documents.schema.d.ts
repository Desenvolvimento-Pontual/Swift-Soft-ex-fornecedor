import { z } from 'zod';
import { DriverDocumentType } from './entities/fleet-driver-document.entity';
export declare const createDriverDocumentSchema: z.ZodObject<{
    driverUserId: z.ZodString;
    type: z.ZodNativeEnum<typeof DriverDocumentType>;
    title: z.ZodEffects<z.ZodString, string, unknown>;
    documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    issueDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
    expirationDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    type?: DriverDocumentType;
    description?: string;
    title?: string;
    driverUserId?: string;
    documentNumber?: string;
    issueDate?: string;
    expirationDate?: string;
}, {
    type?: DriverDocumentType;
    description?: unknown;
    title?: unknown;
    driverUserId?: string;
    documentNumber?: unknown;
    issueDate?: unknown;
    expirationDate?: unknown;
}>;
export declare const updateDriverDocumentSchema: z.ZodObject<{
    driverUserId: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodNativeEnum<typeof DriverDocumentType>>;
    title: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
    documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    issueDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
    expirationDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    type?: DriverDocumentType;
    description?: string;
    title?: string;
    driverUserId?: string;
    documentNumber?: string;
    issueDate?: string;
    expirationDate?: string;
}, {
    type?: DriverDocumentType;
    description?: unknown;
    title?: unknown;
    driverUserId?: string;
    documentNumber?: unknown;
    issueDate?: unknown;
    expirationDate?: unknown;
}>;
export declare const driverDocumentPaginationSchema: z.ZodObject<{
    page: z.ZodDefault<z.ZodNumber>;
    limit: z.ZodDefault<z.ZodNumber>;
    driverUserId: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodNativeEnum<typeof DriverDocumentType>>;
}, "strip", z.ZodTypeAny, {
    type?: DriverDocumentType;
    page?: number;
    limit?: number;
    driverUserId?: string;
}, {
    type?: DriverDocumentType;
    page?: number;
    limit?: number;
    driverUserId?: string;
}>;
export type CreateDriverDocumentInput = z.infer<typeof createDriverDocumentSchema>;
export type UpdateDriverDocumentInput = z.infer<typeof updateDriverDocumentSchema>;
export type DriverDocumentPaginationInput = z.infer<typeof driverDocumentPaginationSchema>;
export declare class CreateDriverDocumentDto {
    static schema: z.ZodObject<{
        driverUserId: z.ZodString;
        type: z.ZodNativeEnum<typeof DriverDocumentType>;
        title: z.ZodEffects<z.ZodString, string, unknown>;
        documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        issueDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
        expirationDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        type?: DriverDocumentType;
        description?: string;
        title?: string;
        driverUserId?: string;
        documentNumber?: string;
        issueDate?: string;
        expirationDate?: string;
    }, {
        type?: DriverDocumentType;
        description?: unknown;
        title?: unknown;
        driverUserId?: string;
        documentNumber?: unknown;
        issueDate?: unknown;
        expirationDate?: unknown;
    }>;
}
export declare class UpdateDriverDocumentDto {
    static schema: z.ZodObject<{
        driverUserId: z.ZodOptional<z.ZodString>;
        type: z.ZodOptional<z.ZodNativeEnum<typeof DriverDocumentType>>;
        title: z.ZodOptional<z.ZodEffects<z.ZodString, string, unknown>>;
        documentNumber: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        issueDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
        expirationDate: z.ZodEffects<z.ZodOptional<z.ZodEffects<z.ZodString, string, string>>, string, unknown>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        type?: DriverDocumentType;
        description?: string;
        title?: string;
        driverUserId?: string;
        documentNumber?: string;
        issueDate?: string;
        expirationDate?: string;
    }, {
        type?: DriverDocumentType;
        description?: unknown;
        title?: unknown;
        driverUserId?: string;
        documentNumber?: unknown;
        issueDate?: unknown;
        expirationDate?: unknown;
    }>;
}
export declare class DriverDocumentPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodDefault<z.ZodNumber>;
        limit: z.ZodDefault<z.ZodNumber>;
        driverUserId: z.ZodOptional<z.ZodString>;
        type: z.ZodOptional<z.ZodNativeEnum<typeof DriverDocumentType>>;
    }, "strip", z.ZodTypeAny, {
        type?: DriverDocumentType;
        page?: number;
        limit?: number;
        driverUserId?: string;
    }, {
        type?: DriverDocumentType;
        page?: number;
        limit?: number;
        driverUserId?: string;
    }>;
}
