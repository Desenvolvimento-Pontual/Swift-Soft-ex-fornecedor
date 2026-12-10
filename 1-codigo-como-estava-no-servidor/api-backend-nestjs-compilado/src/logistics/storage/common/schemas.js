"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReconcileStorageBalanceDto = exports.UpdateStorageBalanceDto = exports.CreateStorageBalanceDto = exports.StorageBalancePaginationDto = exports.UpdateStorageMovementDocumentDto = exports.UploadStorageMovementDocumentDto = exports.UpdateStorageMovementDto = exports.StorageMovementPaginationDto = exports.CreateStorageMovementDto = exports.StorageTankPaginationDto = exports.UpdateStorageTankDto = exports.CreateStorageTankDto = exports.FacilityPaginationDto = exports.UpdateFacilityDto = exports.CreateFacilityDto = exports.reconcileBalanceSchema = exports.updateBalanceSchema = exports.createBalanceSchema = exports.balancePaginationSchema = exports.updateMovementDocumentSchema = exports.uploadMovementDocumentSchema = exports.updateMovementSchema = exports.movementPaginationSchema = exports.createMovementSchema = exports.tankPaginationSchema = exports.updateTankSchema = exports.createTankSchema = exports.facilityPaginationSchema = exports.updateFacilitySchema = exports.createFacilitySchema = void 0;
const zod_1 = require("zod");
const product_entity_1 = require("../../../administration/products/product.entity");
const storage_facility_entity_1 = require("../facilities/storage-facility.entity");
const storage_movement_entity_1 = require("../movements/storage-movement.entity");
const storage_tank_entity_1 = require("../tanks/storage-tank.entity");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v.trim() : String(v);
}, zod_1.z.string().nullable().optional());
const uuidRequired = zod_1.z.preprocess((v) => String(v), zod_1.z.string().uuid());
const uuidOptional = zod_1.z.preprocess((v) => (v === '' || v === undefined || v === null ? undefined : String(v)), zod_1.z.string().uuid().optional());
const uuidNullable = zod_1.z.preprocess((v) => (v === '' || v === undefined || v === null ? null : String(v)), zod_1.z.string().uuid().nullable());
const liters = zod_1.z.coerce.number().positive();
const nonNegativeLiters = zod_1.z.coerce.number().min(0);
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.createFacilitySchema = zod_1.z.object({
    code: zod_1.z.string().trim().min(1),
    name: zod_1.z.string().trim().min(1),
    city: nullableString,
    state: nullableString,
    status: zod_1.z.nativeEnum(storage_facility_entity_1.StorageFacilityStatus).optional(),
    acceptableVarianceLiters20c: nonNegativeLiters.optional(),
});
exports.updateFacilitySchema = exports.createFacilitySchema.partial();
exports.facilityPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    sortBy: zod_1.z.enum(['createdAt', 'name', 'code', 'status']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.createTankSchema = zod_1.z.object({
    facilityId: uuidRequired,
    defaultProductId: uuidNullable.optional(),
    code: zod_1.z.string().trim().min(1),
    name: zod_1.z.string().trim().min(1),
    capacityLiters20c: liters,
    status: zod_1.z.nativeEnum(storage_tank_entity_1.StorageTankStatus).optional(),
    allowsMultiLot: zod_1.z.coerce.boolean().optional(),
    description: nullableString,
});
exports.updateTankSchema = zod_1.z.object({
    facilityId: uuidOptional,
    defaultProductId: uuidNullable.optional(),
    code: zod_1.z.string().trim().min(1).optional(),
    name: zod_1.z.string().trim().min(1).optional(),
    capacityLiters20c: liters.optional(),
    status: zod_1.z.nativeEnum(storage_tank_entity_1.StorageTankStatus).optional(),
    allowsMultiLot: zod_1.z.coerce.boolean().optional(),
    description: nullableString,
});
exports.tankPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    facilityId: uuidOptional,
    productId: uuidOptional,
    sortBy: zod_1.z.enum(['createdAt', 'name', 'code', 'status']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.createMovementSchema = zod_1.z
    .object({
    facilityId: uuidRequired,
    tankId: uuidNullable.optional(),
    productId: uuidRequired,
    movementType: zod_1.z.nativeEnum(storage_movement_entity_1.StorageMovementType),
    direction: zod_1.z.nativeEnum(storage_movement_entity_1.StorageMovementDirection),
    quantityLiters20c: liters.optional(),
    quantity: liters.optional(),
    measurementUnit: zod_1.z.nativeEnum(product_entity_1.MeasurementUnit).optional(),
    lotCode: nullableString,
    orderReferenceId: uuidOptional,
    relatedMovementId: uuidOptional,
    counterpartyFacilityId: uuidOptional,
    counterpartyTankId: uuidOptional,
    sourceDocumentType: nullableString,
    sourceDocumentId: uuidOptional,
    notes: nullableString,
    occurredAt: zod_1.z.coerce.date().optional(),
})
    .superRefine((data, ctx) => {
    const hasLiters = typeof data.quantityLiters20c === 'number';
    const hasQuantity = typeof data.quantity === 'number';
    const hasUnit = typeof data.measurementUnit !== 'undefined';
    if (!hasLiters && !hasQuantity) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['quantityLiters20c'],
            message: 'Informe quantityLiters20c ou quantity',
        });
    }
    if (hasQuantity && !hasUnit) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['measurementUnit'],
            message: 'measurementUnit obrigatoria quando quantity for informada',
        });
    }
});
exports.movementPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    facilityId: uuidOptional,
    tankId: uuidOptional,
    productId: uuidOptional,
    movementType: zod_1.z.nativeEnum(storage_movement_entity_1.StorageMovementType).optional(),
    lotCode: zod_1.z.preprocess((v) => (v === undefined || v === null || v === '' ? undefined : String(v)), zod_1.z.string().optional()),
    orderReferenceId: uuidOptional,
    sortBy: zod_1.z.enum(['occurredAt', 'createdAt']).default('occurredAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.updateMovementSchema = zod_1.z.object({
    facilityId: uuidOptional,
    tankId: uuidNullable.optional(),
    productId: uuidOptional,
    movementType: zod_1.z.nativeEnum(storage_movement_entity_1.StorageMovementType).optional(),
    direction: zod_1.z.nativeEnum(storage_movement_entity_1.StorageMovementDirection).optional(),
    quantityLiters20c: liters.optional(),
    quantity: liters.optional(),
    measurementUnit: zod_1.z.nativeEnum(product_entity_1.MeasurementUnit).optional(),
    lotCode: nullableString,
    orderReferenceId: uuidNullable.optional(),
    relatedMovementId: uuidNullable.optional(),
    counterpartyFacilityId: uuidNullable.optional(),
    counterpartyTankId: uuidNullable.optional(),
    sourceDocumentType: nullableString,
    sourceDocumentId: uuidNullable.optional(),
    clearAllDocuments: zod_1.z.coerce.boolean().optional(),
    removeDocumentIds: zod_1.z.array(zod_1.z.string().uuid()).max(100).optional(),
    notes: nullableString,
    occurredAt: zod_1.z.coerce.date().optional(),
});
exports.uploadMovementDocumentSchema = zod_1.z.object({
    sourceDocumentType: zod_1.z.string().trim().min(1),
    sourceDocumentUrl: zod_1.z.string().trim().url().optional(),
    documentId: uuidOptional,
    number: zod_1.z.string().trim().min(1).optional(),
    documentNumber: zod_1.z.string().trim().min(1).optional(),
    issuedAt: zod_1.z.string().trim().min(1).optional(),
    issueDate: zod_1.z.string().trim().min(1).optional(),
    description: nullableString,
    notes: nullableString,
});
exports.updateMovementDocumentSchema = zod_1.z.object({
    sourceDocumentType: nullableString,
    sourceDocumentUrl: zod_1.z.string().trim().url().nullable().optional(),
    sourceDocumentId: uuidNullable.optional(),
    number: zod_1.z.string().trim().min(1).optional(),
    documentNumber: zod_1.z.string().trim().min(1).optional(),
    issuedAt: zod_1.z.string().trim().min(1).optional(),
    issueDate: zod_1.z.string().trim().min(1).optional(),
    description: nullableString,
    notes: nullableString,
});
exports.balancePaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    facilityId: uuidOptional,
    tankId: uuidOptional,
    productId: uuidOptional,
    lotCode: zod_1.z.preprocess((v) => (v === undefined || v === null || v === '' ? undefined : String(v)), zod_1.z.string().optional()),
    sortBy: zod_1.z
        .enum([
        'updatedAt',
        'availableLiters20c',
        'varianceLiters20c',
        'availableQuantity',
        'varianceQuantity',
    ])
        .default('updatedAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
exports.createBalanceSchema = zod_1.z.object({
    facilityId: uuidRequired,
    tankId: uuidNullable.optional(),
    productId: uuidRequired,
    lotCode: nullableString,
    systemQuantity: nonNegativeLiters.optional(),
    systemLiters20c: nonNegativeLiters.optional().default(0),
    physicalQuantity: nonNegativeLiters.optional(),
    physicalLiters20c: nonNegativeLiters.optional().default(0),
    reservedQuantity: nonNegativeLiters.optional(),
    reservedLiters20c: nonNegativeLiters.optional().default(0),
    acceptableVarianceLiters20c: nonNegativeLiters.optional().default(0),
});
exports.updateBalanceSchema = zod_1.z.object({
    physicalQuantity: nonNegativeLiters.optional(),
    physicalLiters20c: nonNegativeLiters.optional(),
    acceptableVarianceLiters20c: nonNegativeLiters.optional(),
    notes: nullableString,
});
exports.reconcileBalanceSchema = zod_1.z
    .object({
    physicalQuantity: nonNegativeLiters.optional(),
    physicalLiters20c: nonNegativeLiters.optional(),
    notes: nullableString,
    applyAdjustment: zod_1.z.coerce.boolean().optional().default(false),
})
    .superRefine((data, ctx) => {
    if (typeof data.physicalQuantity !== 'number' &&
        typeof data.physicalLiters20c !== 'number') {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['physicalQuantity'],
            message: 'Informe physicalQuantity ou physicalLiters20c',
        });
    }
});
class CreateFacilityDto {
}
exports.CreateFacilityDto = CreateFacilityDto;
CreateFacilityDto.schema = exports.createFacilitySchema;
class UpdateFacilityDto {
}
exports.UpdateFacilityDto = UpdateFacilityDto;
UpdateFacilityDto.schema = exports.updateFacilitySchema;
class FacilityPaginationDto {
}
exports.FacilityPaginationDto = FacilityPaginationDto;
FacilityPaginationDto.schema = exports.facilityPaginationSchema;
class CreateStorageTankDto {
}
exports.CreateStorageTankDto = CreateStorageTankDto;
CreateStorageTankDto.schema = exports.createTankSchema;
class UpdateStorageTankDto {
}
exports.UpdateStorageTankDto = UpdateStorageTankDto;
UpdateStorageTankDto.schema = exports.updateTankSchema;
class StorageTankPaginationDto {
}
exports.StorageTankPaginationDto = StorageTankPaginationDto;
StorageTankPaginationDto.schema = exports.tankPaginationSchema;
class CreateStorageMovementDto {
}
exports.CreateStorageMovementDto = CreateStorageMovementDto;
CreateStorageMovementDto.schema = exports.createMovementSchema;
class StorageMovementPaginationDto {
}
exports.StorageMovementPaginationDto = StorageMovementPaginationDto;
StorageMovementPaginationDto.schema = exports.movementPaginationSchema;
class UpdateStorageMovementDto {
}
exports.UpdateStorageMovementDto = UpdateStorageMovementDto;
UpdateStorageMovementDto.schema = exports.updateMovementSchema;
class UploadStorageMovementDocumentDto {
}
exports.UploadStorageMovementDocumentDto = UploadStorageMovementDocumentDto;
UploadStorageMovementDocumentDto.schema = exports.uploadMovementDocumentSchema;
class UpdateStorageMovementDocumentDto {
}
exports.UpdateStorageMovementDocumentDto = UpdateStorageMovementDocumentDto;
UpdateStorageMovementDocumentDto.schema = exports.updateMovementDocumentSchema;
class StorageBalancePaginationDto {
}
exports.StorageBalancePaginationDto = StorageBalancePaginationDto;
StorageBalancePaginationDto.schema = exports.balancePaginationSchema;
class CreateStorageBalanceDto {
}
exports.CreateStorageBalanceDto = CreateStorageBalanceDto;
CreateStorageBalanceDto.schema = exports.createBalanceSchema;
class UpdateStorageBalanceDto {
}
exports.UpdateStorageBalanceDto = UpdateStorageBalanceDto;
UpdateStorageBalanceDto.schema = exports.updateBalanceSchema;
class ReconcileStorageBalanceDto {
}
exports.ReconcileStorageBalanceDto = ReconcileStorageBalanceDto;
ReconcileStorageBalanceDto.schema = exports.reconcileBalanceSchema;
//# sourceMappingURL=schemas.js.map