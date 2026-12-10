import { z } from 'zod';
import { MeasurementUnit } from '../../../administration/products/product.entity';
import { StorageFacilityStatus } from '../facilities/storage-facility.entity';
import { StorageMovementDirection, StorageMovementType } from '../movements/storage-movement.entity';
import { StorageTankStatus } from '../tanks/storage-tank.entity';
export declare const createFacilitySchema: z.ZodObject<{
    code: z.ZodString;
    name: z.ZodString;
    city: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    state: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof StorageFacilityStatus>>;
    acceptableVarianceLiters20c: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    code?: string;
    status?: StorageFacilityStatus;
    city?: string;
    state?: string;
    acceptableVarianceLiters20c?: number;
}, {
    name?: string;
    code?: string;
    status?: StorageFacilityStatus;
    city?: unknown;
    state?: unknown;
    acceptableVarianceLiters20c?: number;
}>;
export declare const updateFacilitySchema: z.ZodObject<{
    code: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    city: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>>;
    state: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>>;
    status: z.ZodOptional<z.ZodOptional<z.ZodNativeEnum<typeof StorageFacilityStatus>>>;
    acceptableVarianceLiters20c: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    code?: string;
    status?: StorageFacilityStatus;
    city?: string;
    state?: string;
    acceptableVarianceLiters20c?: number;
}, {
    name?: string;
    code?: string;
    status?: StorageFacilityStatus;
    city?: unknown;
    state?: unknown;
    acceptableVarianceLiters20c?: number;
}>;
export declare const facilityPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "name", "code", "status"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "code" | "status";
    sortOrder?: "asc" | "desc";
}, {
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt" | "code" | "status";
    sortOrder?: "asc" | "desc";
}>;
export declare const createTankSchema: z.ZodObject<{
    facilityId: z.ZodEffects<z.ZodString, string, unknown>;
    defaultProductId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    code: z.ZodString;
    name: z.ZodString;
    capacityLiters20c: z.ZodNumber;
    status: z.ZodOptional<z.ZodNativeEnum<typeof StorageTankStatus>>;
    allowsMultiLot: z.ZodOptional<z.ZodBoolean>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    code?: string;
    status?: StorageTankStatus;
    facilityId?: string;
    defaultProductId?: string;
    capacityLiters20c?: number;
    allowsMultiLot?: boolean;
}, {
    name?: string;
    description?: unknown;
    code?: string;
    status?: StorageTankStatus;
    facilityId?: unknown;
    defaultProductId?: unknown;
    capacityLiters20c?: number;
    allowsMultiLot?: boolean;
}>;
export declare const updateTankSchema: z.ZodObject<{
    facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    defaultProductId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    code: z.ZodOptional<z.ZodString>;
    name: z.ZodOptional<z.ZodString>;
    capacityLiters20c: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodNativeEnum<typeof StorageTankStatus>>;
    allowsMultiLot: z.ZodOptional<z.ZodBoolean>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    name?: string;
    description?: string;
    code?: string;
    status?: StorageTankStatus;
    facilityId?: string;
    defaultProductId?: string;
    capacityLiters20c?: number;
    allowsMultiLot?: boolean;
}, {
    name?: string;
    description?: unknown;
    code?: string;
    status?: StorageTankStatus;
    facilityId?: unknown;
    defaultProductId?: unknown;
    capacityLiters20c?: number;
    allowsMultiLot?: boolean;
}>;
export declare const tankPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "name", "code", "status"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
    sortBy?: "name" | "createdAt" | "code" | "status";
    sortOrder?: "asc" | "desc";
    productId?: string;
    facilityId?: string;
}, {
    page?: unknown;
    limit?: unknown;
    sortBy?: "name" | "createdAt" | "code" | "status";
    sortOrder?: "asc" | "desc";
    productId?: unknown;
    facilityId?: unknown;
}>;
export declare const createMovementSchema: z.ZodEffects<z.ZodObject<{
    facilityId: z.ZodEffects<z.ZodString, string, unknown>;
    tankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    productId: z.ZodEffects<z.ZodString, string, unknown>;
    movementType: z.ZodNativeEnum<typeof StorageMovementType>;
    direction: z.ZodNativeEnum<typeof StorageMovementDirection>;
    quantityLiters20c: z.ZodOptional<z.ZodNumber>;
    quantity: z.ZodOptional<z.ZodNumber>;
    measurementUnit: z.ZodOptional<z.ZodNativeEnum<typeof MeasurementUnit>>;
    lotCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    orderReferenceId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    relatedMovementId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    counterpartyFacilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    counterpartyTankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    sourceDocumentType: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    sourceDocumentId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    occurredAt: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    quantityLiters20c?: number;
    quantity?: number;
    productId?: string;
    tankId?: string;
    facilityId?: string;
    lotCode?: string;
    measurementUnit?: MeasurementUnit;
    movementType?: StorageMovementType;
    direction?: StorageMovementDirection;
    orderReferenceId?: string;
    relatedMovementId?: string;
    counterpartyFacilityId?: string;
    counterpartyTankId?: string;
    notes?: string;
    occurredAt?: Date;
    sourceDocumentType?: string;
    sourceDocumentId?: string;
}, {
    quantityLiters20c?: number;
    quantity?: number;
    productId?: unknown;
    tankId?: unknown;
    facilityId?: unknown;
    lotCode?: unknown;
    measurementUnit?: MeasurementUnit;
    movementType?: StorageMovementType;
    direction?: StorageMovementDirection;
    orderReferenceId?: unknown;
    relatedMovementId?: unknown;
    counterpartyFacilityId?: unknown;
    counterpartyTankId?: unknown;
    notes?: unknown;
    occurredAt?: Date;
    sourceDocumentType?: unknown;
    sourceDocumentId?: unknown;
}>, {
    quantityLiters20c?: number;
    quantity?: number;
    productId?: string;
    tankId?: string;
    facilityId?: string;
    lotCode?: string;
    measurementUnit?: MeasurementUnit;
    movementType?: StorageMovementType;
    direction?: StorageMovementDirection;
    orderReferenceId?: string;
    relatedMovementId?: string;
    counterpartyFacilityId?: string;
    counterpartyTankId?: string;
    notes?: string;
    occurredAt?: Date;
    sourceDocumentType?: string;
    sourceDocumentId?: string;
}, {
    quantityLiters20c?: number;
    quantity?: number;
    productId?: unknown;
    tankId?: unknown;
    facilityId?: unknown;
    lotCode?: unknown;
    measurementUnit?: MeasurementUnit;
    movementType?: StorageMovementType;
    direction?: StorageMovementDirection;
    orderReferenceId?: unknown;
    relatedMovementId?: unknown;
    counterpartyFacilityId?: unknown;
    counterpartyTankId?: unknown;
    notes?: unknown;
    occurredAt?: Date;
    sourceDocumentType?: unknown;
    sourceDocumentId?: unknown;
}>;
export declare const movementPaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    tankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    movementType: z.ZodOptional<z.ZodNativeEnum<typeof StorageMovementType>>;
    lotCode: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    orderReferenceId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["occurredAt", "createdAt"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
    sortBy?: "createdAt" | "occurredAt";
    sortOrder?: "asc" | "desc";
    productId?: string;
    tankId?: string;
    facilityId?: string;
    lotCode?: string;
    movementType?: StorageMovementType;
    orderReferenceId?: string;
}, {
    page?: unknown;
    limit?: unknown;
    sortBy?: "createdAt" | "occurredAt";
    sortOrder?: "asc" | "desc";
    productId?: unknown;
    tankId?: unknown;
    facilityId?: unknown;
    lotCode?: unknown;
    movementType?: StorageMovementType;
    orderReferenceId?: unknown;
}>;
export declare const updateMovementSchema: z.ZodObject<{
    facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    tankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    movementType: z.ZodOptional<z.ZodNativeEnum<typeof StorageMovementType>>;
    direction: z.ZodOptional<z.ZodNativeEnum<typeof StorageMovementDirection>>;
    quantityLiters20c: z.ZodOptional<z.ZodNumber>;
    quantity: z.ZodOptional<z.ZodNumber>;
    measurementUnit: z.ZodOptional<z.ZodNativeEnum<typeof MeasurementUnit>>;
    lotCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    orderReferenceId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    relatedMovementId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    counterpartyFacilityId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    counterpartyTankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    sourceDocumentType: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    sourceDocumentId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    clearAllDocuments: z.ZodOptional<z.ZodBoolean>;
    removeDocumentIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    occurredAt: z.ZodOptional<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    quantityLiters20c?: number;
    quantity?: number;
    productId?: string;
    tankId?: string;
    facilityId?: string;
    lotCode?: string;
    measurementUnit?: MeasurementUnit;
    movementType?: StorageMovementType;
    direction?: StorageMovementDirection;
    orderReferenceId?: string;
    relatedMovementId?: string;
    counterpartyFacilityId?: string;
    counterpartyTankId?: string;
    notes?: string;
    occurredAt?: Date;
    sourceDocumentType?: string;
    sourceDocumentId?: string;
    clearAllDocuments?: boolean;
    removeDocumentIds?: string[];
}, {
    quantityLiters20c?: number;
    quantity?: number;
    productId?: unknown;
    tankId?: unknown;
    facilityId?: unknown;
    lotCode?: unknown;
    measurementUnit?: MeasurementUnit;
    movementType?: StorageMovementType;
    direction?: StorageMovementDirection;
    orderReferenceId?: unknown;
    relatedMovementId?: unknown;
    counterpartyFacilityId?: unknown;
    counterpartyTankId?: unknown;
    notes?: unknown;
    occurredAt?: Date;
    sourceDocumentType?: unknown;
    sourceDocumentId?: unknown;
    clearAllDocuments?: boolean;
    removeDocumentIds?: string[];
}>;
export declare const uploadMovementDocumentSchema: z.ZodObject<{
    sourceDocumentType: z.ZodString;
    sourceDocumentUrl: z.ZodOptional<z.ZodString>;
    documentId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    number: z.ZodOptional<z.ZodString>;
    documentNumber: z.ZodOptional<z.ZodString>;
    issuedAt: z.ZodOptional<z.ZodString>;
    issueDate: z.ZodOptional<z.ZodString>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    number?: string;
    description?: string;
    documentNumber?: string;
    issueDate?: string;
    notes?: string;
    sourceDocumentType?: string;
    sourceDocumentUrl?: string;
    documentId?: string;
    issuedAt?: string;
}, {
    number?: string;
    description?: unknown;
    documentNumber?: string;
    issueDate?: string;
    notes?: unknown;
    sourceDocumentType?: string;
    sourceDocumentUrl?: string;
    documentId?: unknown;
    issuedAt?: string;
}>;
export declare const updateMovementDocumentSchema: z.ZodObject<{
    sourceDocumentType: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    sourceDocumentUrl: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    sourceDocumentId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    number: z.ZodOptional<z.ZodString>;
    documentNumber: z.ZodOptional<z.ZodString>;
    issuedAt: z.ZodOptional<z.ZodString>;
    issueDate: z.ZodOptional<z.ZodString>;
    description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    number?: string;
    description?: string;
    documentNumber?: string;
    issueDate?: string;
    notes?: string;
    sourceDocumentType?: string;
    sourceDocumentId?: string;
    sourceDocumentUrl?: string;
    issuedAt?: string;
}, {
    number?: string;
    description?: unknown;
    documentNumber?: string;
    issueDate?: string;
    notes?: unknown;
    sourceDocumentType?: unknown;
    sourceDocumentId?: unknown;
    sourceDocumentUrl?: string;
    issuedAt?: string;
}>;
export declare const balancePaginationSchema: z.ZodObject<{
    page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
    facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    tankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    lotCode: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
    sortBy: z.ZodDefault<z.ZodEnum<["updatedAt", "availableLiters20c", "varianceLiters20c", "availableQuantity", "varianceQuantity"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    page?: number;
    limit?: number;
    sortBy?: "updatedAt" | "availableLiters20c" | "availableQuantity" | "varianceLiters20c" | "varianceQuantity";
    sortOrder?: "asc" | "desc";
    productId?: string;
    tankId?: string;
    facilityId?: string;
    lotCode?: string;
}, {
    page?: unknown;
    limit?: unknown;
    sortBy?: "updatedAt" | "availableLiters20c" | "availableQuantity" | "varianceLiters20c" | "varianceQuantity";
    sortOrder?: "asc" | "desc";
    productId?: unknown;
    tankId?: unknown;
    facilityId?: unknown;
    lotCode?: unknown;
}>;
export declare const createBalanceSchema: z.ZodObject<{
    facilityId: z.ZodEffects<z.ZodString, string, unknown>;
    tankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
    productId: z.ZodEffects<z.ZodString, string, unknown>;
    lotCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    systemQuantity: z.ZodOptional<z.ZodNumber>;
    systemLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    physicalQuantity: z.ZodOptional<z.ZodNumber>;
    physicalLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    reservedQuantity: z.ZodOptional<z.ZodNumber>;
    reservedLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    acceptableVarianceLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    productId?: string;
    tankId?: string;
    facilityId?: string;
    lotCode?: string;
    systemLiters20c?: number;
    systemQuantity?: number;
    physicalLiters20c?: number;
    physicalQuantity?: number;
    reservedLiters20c?: number;
    reservedQuantity?: number;
    acceptableVarianceLiters20c?: number;
}, {
    productId?: unknown;
    tankId?: unknown;
    facilityId?: unknown;
    lotCode?: unknown;
    systemLiters20c?: number;
    systemQuantity?: number;
    physicalLiters20c?: number;
    physicalQuantity?: number;
    reservedLiters20c?: number;
    reservedQuantity?: number;
    acceptableVarianceLiters20c?: number;
}>;
export declare const updateBalanceSchema: z.ZodObject<{
    physicalQuantity: z.ZodOptional<z.ZodNumber>;
    physicalLiters20c: z.ZodOptional<z.ZodNumber>;
    acceptableVarianceLiters20c: z.ZodOptional<z.ZodNumber>;
    notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
}, "strip", z.ZodTypeAny, {
    physicalLiters20c?: number;
    physicalQuantity?: number;
    acceptableVarianceLiters20c?: number;
    notes?: string;
}, {
    physicalLiters20c?: number;
    physicalQuantity?: number;
    acceptableVarianceLiters20c?: number;
    notes?: unknown;
}>;
export declare const reconcileBalanceSchema: z.ZodEffects<z.ZodObject<{
    physicalQuantity: z.ZodOptional<z.ZodNumber>;
    physicalLiters20c: z.ZodOptional<z.ZodNumber>;
    notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    applyAdjustment: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    physicalLiters20c?: number;
    physicalQuantity?: number;
    notes?: string;
    applyAdjustment?: boolean;
}, {
    physicalLiters20c?: number;
    physicalQuantity?: number;
    notes?: unknown;
    applyAdjustment?: boolean;
}>, {
    physicalLiters20c?: number;
    physicalQuantity?: number;
    notes?: string;
    applyAdjustment?: boolean;
}, {
    physicalLiters20c?: number;
    physicalQuantity?: number;
    notes?: unknown;
    applyAdjustment?: boolean;
}>;
export type CreateFacilityInput = z.infer<typeof createFacilitySchema>;
export type UpdateFacilityInput = z.infer<typeof updateFacilitySchema>;
export type FacilityPaginationInput = z.infer<typeof facilityPaginationSchema>;
export type CreateTankInput = z.infer<typeof createTankSchema>;
export type UpdateTankInput = z.infer<typeof updateTankSchema>;
export type TankPaginationInput = z.infer<typeof tankPaginationSchema>;
export type CreateMovementInput = z.infer<typeof createMovementSchema>;
export type MovementPaginationInput = z.infer<typeof movementPaginationSchema>;
export type UpdateMovementInput = z.infer<typeof updateMovementSchema>;
export type UploadMovementDocumentInput = z.infer<typeof uploadMovementDocumentSchema>;
export type UpdateMovementDocumentInput = z.infer<typeof updateMovementDocumentSchema>;
export type BalancePaginationInput = z.infer<typeof balancePaginationSchema>;
export type CreateBalanceInput = z.infer<typeof createBalanceSchema>;
export type UpdateBalanceInput = z.infer<typeof updateBalanceSchema>;
export type ReconcileBalanceInput = z.infer<typeof reconcileBalanceSchema>;
export declare class CreateFacilityDto {
    static schema: z.ZodObject<{
        code: z.ZodString;
        name: z.ZodString;
        city: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        state: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof StorageFacilityStatus>>;
        acceptableVarianceLiters20c: z.ZodOptional<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        code?: string;
        status?: StorageFacilityStatus;
        city?: string;
        state?: string;
        acceptableVarianceLiters20c?: number;
    }, {
        name?: string;
        code?: string;
        status?: StorageFacilityStatus;
        city?: unknown;
        state?: unknown;
        acceptableVarianceLiters20c?: number;
    }>;
}
export declare class UpdateFacilityDto {
    static schema: z.ZodObject<{
        code: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        city: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>>;
        state: z.ZodOptional<z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>>;
        status: z.ZodOptional<z.ZodOptional<z.ZodNativeEnum<typeof StorageFacilityStatus>>>;
        acceptableVarianceLiters20c: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        code?: string;
        status?: StorageFacilityStatus;
        city?: string;
        state?: string;
        acceptableVarianceLiters20c?: number;
    }, {
        name?: string;
        code?: string;
        status?: StorageFacilityStatus;
        city?: unknown;
        state?: unknown;
        acceptableVarianceLiters20c?: number;
    }>;
}
export declare class FacilityPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "name", "code", "status"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt" | "code" | "status";
        sortOrder?: "asc" | "desc";
    }, {
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt" | "code" | "status";
        sortOrder?: "asc" | "desc";
    }>;
}
export declare class CreateStorageTankDto {
    static schema: z.ZodObject<{
        facilityId: z.ZodEffects<z.ZodString, string, unknown>;
        defaultProductId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        code: z.ZodString;
        name: z.ZodString;
        capacityLiters20c: z.ZodNumber;
        status: z.ZodOptional<z.ZodNativeEnum<typeof StorageTankStatus>>;
        allowsMultiLot: z.ZodOptional<z.ZodBoolean>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        code?: string;
        status?: StorageTankStatus;
        facilityId?: string;
        defaultProductId?: string;
        capacityLiters20c?: number;
        allowsMultiLot?: boolean;
    }, {
        name?: string;
        description?: unknown;
        code?: string;
        status?: StorageTankStatus;
        facilityId?: unknown;
        defaultProductId?: unknown;
        capacityLiters20c?: number;
        allowsMultiLot?: boolean;
    }>;
}
export declare class UpdateStorageTankDto {
    static schema: z.ZodObject<{
        facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        defaultProductId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        code: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        capacityLiters20c: z.ZodOptional<z.ZodNumber>;
        status: z.ZodOptional<z.ZodNativeEnum<typeof StorageTankStatus>>;
        allowsMultiLot: z.ZodOptional<z.ZodBoolean>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        name?: string;
        description?: string;
        code?: string;
        status?: StorageTankStatus;
        facilityId?: string;
        defaultProductId?: string;
        capacityLiters20c?: number;
        allowsMultiLot?: boolean;
    }, {
        name?: string;
        description?: unknown;
        code?: string;
        status?: StorageTankStatus;
        facilityId?: unknown;
        defaultProductId?: unknown;
        capacityLiters20c?: number;
        allowsMultiLot?: boolean;
    }>;
}
export declare class StorageTankPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["createdAt", "name", "code", "status"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        page?: number;
        limit?: number;
        sortBy?: "name" | "createdAt" | "code" | "status";
        sortOrder?: "asc" | "desc";
        productId?: string;
        facilityId?: string;
    }, {
        page?: unknown;
        limit?: unknown;
        sortBy?: "name" | "createdAt" | "code" | "status";
        sortOrder?: "asc" | "desc";
        productId?: unknown;
        facilityId?: unknown;
    }>;
}
export declare class CreateStorageMovementDto {
    static schema: z.ZodEffects<z.ZodObject<{
        facilityId: z.ZodEffects<z.ZodString, string, unknown>;
        tankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        productId: z.ZodEffects<z.ZodString, string, unknown>;
        movementType: z.ZodNativeEnum<typeof StorageMovementType>;
        direction: z.ZodNativeEnum<typeof StorageMovementDirection>;
        quantityLiters20c: z.ZodOptional<z.ZodNumber>;
        quantity: z.ZodOptional<z.ZodNumber>;
        measurementUnit: z.ZodOptional<z.ZodNativeEnum<typeof MeasurementUnit>>;
        lotCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        orderReferenceId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        relatedMovementId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        counterpartyFacilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        counterpartyTankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        sourceDocumentType: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        sourceDocumentId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        occurredAt: z.ZodOptional<z.ZodDate>;
    }, "strip", z.ZodTypeAny, {
        quantityLiters20c?: number;
        quantity?: number;
        productId?: string;
        tankId?: string;
        facilityId?: string;
        lotCode?: string;
        measurementUnit?: MeasurementUnit;
        movementType?: StorageMovementType;
        direction?: StorageMovementDirection;
        orderReferenceId?: string;
        relatedMovementId?: string;
        counterpartyFacilityId?: string;
        counterpartyTankId?: string;
        notes?: string;
        occurredAt?: Date;
        sourceDocumentType?: string;
        sourceDocumentId?: string;
    }, {
        quantityLiters20c?: number;
        quantity?: number;
        productId?: unknown;
        tankId?: unknown;
        facilityId?: unknown;
        lotCode?: unknown;
        measurementUnit?: MeasurementUnit;
        movementType?: StorageMovementType;
        direction?: StorageMovementDirection;
        orderReferenceId?: unknown;
        relatedMovementId?: unknown;
        counterpartyFacilityId?: unknown;
        counterpartyTankId?: unknown;
        notes?: unknown;
        occurredAt?: Date;
        sourceDocumentType?: unknown;
        sourceDocumentId?: unknown;
    }>, {
        quantityLiters20c?: number;
        quantity?: number;
        productId?: string;
        tankId?: string;
        facilityId?: string;
        lotCode?: string;
        measurementUnit?: MeasurementUnit;
        movementType?: StorageMovementType;
        direction?: StorageMovementDirection;
        orderReferenceId?: string;
        relatedMovementId?: string;
        counterpartyFacilityId?: string;
        counterpartyTankId?: string;
        notes?: string;
        occurredAt?: Date;
        sourceDocumentType?: string;
        sourceDocumentId?: string;
    }, {
        quantityLiters20c?: number;
        quantity?: number;
        productId?: unknown;
        tankId?: unknown;
        facilityId?: unknown;
        lotCode?: unknown;
        measurementUnit?: MeasurementUnit;
        movementType?: StorageMovementType;
        direction?: StorageMovementDirection;
        orderReferenceId?: unknown;
        relatedMovementId?: unknown;
        counterpartyFacilityId?: unknown;
        counterpartyTankId?: unknown;
        notes?: unknown;
        occurredAt?: Date;
        sourceDocumentType?: unknown;
        sourceDocumentId?: unknown;
    }>;
}
export declare class StorageMovementPaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        tankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        movementType: z.ZodOptional<z.ZodNativeEnum<typeof StorageMovementType>>;
        lotCode: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        orderReferenceId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["occurredAt", "createdAt"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        page?: number;
        limit?: number;
        sortBy?: "createdAt" | "occurredAt";
        sortOrder?: "asc" | "desc";
        productId?: string;
        tankId?: string;
        facilityId?: string;
        lotCode?: string;
        movementType?: StorageMovementType;
        orderReferenceId?: string;
    }, {
        page?: unknown;
        limit?: unknown;
        sortBy?: "createdAt" | "occurredAt";
        sortOrder?: "asc" | "desc";
        productId?: unknown;
        tankId?: unknown;
        facilityId?: unknown;
        lotCode?: unknown;
        movementType?: StorageMovementType;
        orderReferenceId?: unknown;
    }>;
}
export declare class UpdateStorageMovementDto {
    static schema: z.ZodObject<{
        facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        tankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        movementType: z.ZodOptional<z.ZodNativeEnum<typeof StorageMovementType>>;
        direction: z.ZodOptional<z.ZodNativeEnum<typeof StorageMovementDirection>>;
        quantityLiters20c: z.ZodOptional<z.ZodNumber>;
        quantity: z.ZodOptional<z.ZodNumber>;
        measurementUnit: z.ZodOptional<z.ZodNativeEnum<typeof MeasurementUnit>>;
        lotCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        orderReferenceId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        relatedMovementId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        counterpartyFacilityId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        counterpartyTankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        sourceDocumentType: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        sourceDocumentId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        clearAllDocuments: z.ZodOptional<z.ZodBoolean>;
        removeDocumentIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        occurredAt: z.ZodOptional<z.ZodDate>;
    }, "strip", z.ZodTypeAny, {
        quantityLiters20c?: number;
        quantity?: number;
        productId?: string;
        tankId?: string;
        facilityId?: string;
        lotCode?: string;
        measurementUnit?: MeasurementUnit;
        movementType?: StorageMovementType;
        direction?: StorageMovementDirection;
        orderReferenceId?: string;
        relatedMovementId?: string;
        counterpartyFacilityId?: string;
        counterpartyTankId?: string;
        notes?: string;
        occurredAt?: Date;
        sourceDocumentType?: string;
        sourceDocumentId?: string;
        clearAllDocuments?: boolean;
        removeDocumentIds?: string[];
    }, {
        quantityLiters20c?: number;
        quantity?: number;
        productId?: unknown;
        tankId?: unknown;
        facilityId?: unknown;
        lotCode?: unknown;
        measurementUnit?: MeasurementUnit;
        movementType?: StorageMovementType;
        direction?: StorageMovementDirection;
        orderReferenceId?: unknown;
        relatedMovementId?: unknown;
        counterpartyFacilityId?: unknown;
        counterpartyTankId?: unknown;
        notes?: unknown;
        occurredAt?: Date;
        sourceDocumentType?: unknown;
        sourceDocumentId?: unknown;
        clearAllDocuments?: boolean;
        removeDocumentIds?: string[];
    }>;
}
export declare class UploadStorageMovementDocumentDto {
    static schema: z.ZodObject<{
        sourceDocumentType: z.ZodString;
        sourceDocumentUrl: z.ZodOptional<z.ZodString>;
        documentId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        number: z.ZodOptional<z.ZodString>;
        documentNumber: z.ZodOptional<z.ZodString>;
        issuedAt: z.ZodOptional<z.ZodString>;
        issueDate: z.ZodOptional<z.ZodString>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        number?: string;
        description?: string;
        documentNumber?: string;
        issueDate?: string;
        notes?: string;
        sourceDocumentType?: string;
        sourceDocumentUrl?: string;
        documentId?: string;
        issuedAt?: string;
    }, {
        number?: string;
        description?: unknown;
        documentNumber?: string;
        issueDate?: string;
        notes?: unknown;
        sourceDocumentType?: string;
        sourceDocumentUrl?: string;
        documentId?: unknown;
        issuedAt?: string;
    }>;
}
export declare class UpdateStorageMovementDocumentDto {
    static schema: z.ZodObject<{
        sourceDocumentType: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        sourceDocumentUrl: z.ZodOptional<z.ZodNullable<z.ZodString>>;
        sourceDocumentId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        number: z.ZodOptional<z.ZodString>;
        documentNumber: z.ZodOptional<z.ZodString>;
        issuedAt: z.ZodOptional<z.ZodString>;
        issueDate: z.ZodOptional<z.ZodString>;
        description: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        number?: string;
        description?: string;
        documentNumber?: string;
        issueDate?: string;
        notes?: string;
        sourceDocumentType?: string;
        sourceDocumentId?: string;
        sourceDocumentUrl?: string;
        issuedAt?: string;
    }, {
        number?: string;
        description?: unknown;
        documentNumber?: string;
        issueDate?: string;
        notes?: unknown;
        sourceDocumentType?: unknown;
        sourceDocumentId?: unknown;
        sourceDocumentUrl?: string;
        issuedAt?: string;
    }>;
}
export declare class StorageBalancePaginationDto {
    static schema: z.ZodObject<{
        page: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        limit: z.ZodEffects<z.ZodDefault<z.ZodNumber>, number, unknown>;
        facilityId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        tankId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        productId: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        lotCode: z.ZodEffects<z.ZodOptional<z.ZodString>, string, unknown>;
        sortBy: z.ZodDefault<z.ZodEnum<["updatedAt", "availableLiters20c", "varianceLiters20c", "availableQuantity", "varianceQuantity"]>>;
        sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
    }, "strip", z.ZodTypeAny, {
        page?: number;
        limit?: number;
        sortBy?: "updatedAt" | "availableLiters20c" | "availableQuantity" | "varianceLiters20c" | "varianceQuantity";
        sortOrder?: "asc" | "desc";
        productId?: string;
        tankId?: string;
        facilityId?: string;
        lotCode?: string;
    }, {
        page?: unknown;
        limit?: unknown;
        sortBy?: "updatedAt" | "availableLiters20c" | "availableQuantity" | "varianceLiters20c" | "varianceQuantity";
        sortOrder?: "asc" | "desc";
        productId?: unknown;
        tankId?: unknown;
        facilityId?: unknown;
        lotCode?: unknown;
    }>;
}
export declare class CreateStorageBalanceDto {
    static schema: z.ZodObject<{
        facilityId: z.ZodEffects<z.ZodString, string, unknown>;
        tankId: z.ZodOptional<z.ZodEffects<z.ZodNullable<z.ZodString>, string, unknown>>;
        productId: z.ZodEffects<z.ZodString, string, unknown>;
        lotCode: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        systemQuantity: z.ZodOptional<z.ZodNumber>;
        systemLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
        physicalQuantity: z.ZodOptional<z.ZodNumber>;
        physicalLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
        reservedQuantity: z.ZodOptional<z.ZodNumber>;
        reservedLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
        acceptableVarianceLiters20c: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    }, "strip", z.ZodTypeAny, {
        productId?: string;
        tankId?: string;
        facilityId?: string;
        lotCode?: string;
        systemLiters20c?: number;
        systemQuantity?: number;
        physicalLiters20c?: number;
        physicalQuantity?: number;
        reservedLiters20c?: number;
        reservedQuantity?: number;
        acceptableVarianceLiters20c?: number;
    }, {
        productId?: unknown;
        tankId?: unknown;
        facilityId?: unknown;
        lotCode?: unknown;
        systemLiters20c?: number;
        systemQuantity?: number;
        physicalLiters20c?: number;
        physicalQuantity?: number;
        reservedLiters20c?: number;
        reservedQuantity?: number;
        acceptableVarianceLiters20c?: number;
    }>;
}
export declare class UpdateStorageBalanceDto {
    static schema: z.ZodObject<{
        physicalQuantity: z.ZodOptional<z.ZodNumber>;
        physicalLiters20c: z.ZodOptional<z.ZodNumber>;
        acceptableVarianceLiters20c: z.ZodOptional<z.ZodNumber>;
        notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
    }, "strip", z.ZodTypeAny, {
        physicalLiters20c?: number;
        physicalQuantity?: number;
        acceptableVarianceLiters20c?: number;
        notes?: string;
    }, {
        physicalLiters20c?: number;
        physicalQuantity?: number;
        acceptableVarianceLiters20c?: number;
        notes?: unknown;
    }>;
}
export declare class ReconcileStorageBalanceDto {
    static schema: z.ZodEffects<z.ZodObject<{
        physicalQuantity: z.ZodOptional<z.ZodNumber>;
        physicalLiters20c: z.ZodOptional<z.ZodNumber>;
        notes: z.ZodEffects<z.ZodOptional<z.ZodNullable<z.ZodString>>, string, unknown>;
        applyAdjustment: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
    }, "strip", z.ZodTypeAny, {
        physicalLiters20c?: number;
        physicalQuantity?: number;
        notes?: string;
        applyAdjustment?: boolean;
    }, {
        physicalLiters20c?: number;
        physicalQuantity?: number;
        notes?: unknown;
        applyAdjustment?: boolean;
    }>, {
        physicalLiters20c?: number;
        physicalQuantity?: number;
        notes?: string;
        applyAdjustment?: boolean;
    }, {
        physicalLiters20c?: number;
        physicalQuantity?: number;
        notes?: unknown;
        applyAdjustment?: boolean;
    }>;
}
