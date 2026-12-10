"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DriverDocumentPaginationDto = exports.UpdateDriverDocumentDto = exports.CreateDriverDocumentDto = exports.driverDocumentPaginationSchema = exports.updateDriverDocumentSchema = exports.createDriverDocumentSchema = void 0;
const zod_1 = require("zod");
const fleet_driver_document_entity_1 = require("./entities/fleet-driver-document.entity");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v.trim() : String(v);
}, zod_1.z.string().nullable().optional());
const optionalDate = zod_1.z.preprocess((v) => (v === '' || v === undefined || v === null ? undefined : String(v)), zod_1.z
    .string()
    .refine((date) => !Number.isNaN(Date.parse(date)), {
    message: 'validation.invalid_date',
})
    .optional());
exports.createDriverDocumentSchema = zod_1.z.object({
    driverUserId: zod_1.z.string().uuid(),
    type: zod_1.z.nativeEnum(fleet_driver_document_entity_1.DriverDocumentType),
    title: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1)),
    documentNumber: nullableString,
    issueDate: optionalDate,
    expirationDate: optionalDate,
    description: nullableString,
});
exports.updateDriverDocumentSchema = zod_1.z.object({
    driverUserId: zod_1.z.string().uuid().optional(),
    type: zod_1.z.nativeEnum(fleet_driver_document_entity_1.DriverDocumentType).optional(),
    title: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1))
        .optional(),
    documentNumber: nullableString,
    issueDate: optionalDate,
    expirationDate: optionalDate,
    description: nullableString,
});
exports.driverDocumentPaginationSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().min(1).default(1),
    limit: zod_1.z.coerce.number().min(1).max(100).default(10),
    driverUserId: zod_1.z.string().uuid().optional(),
    type: zod_1.z.nativeEnum(fleet_driver_document_entity_1.DriverDocumentType).optional(),
});
class CreateDriverDocumentDto {
}
exports.CreateDriverDocumentDto = CreateDriverDocumentDto;
CreateDriverDocumentDto.schema = exports.createDriverDocumentSchema;
class UpdateDriverDocumentDto {
}
exports.UpdateDriverDocumentDto = UpdateDriverDocumentDto;
UpdateDriverDocumentDto.schema = exports.updateDriverDocumentSchema;
class DriverDocumentPaginationDto {
}
exports.DriverDocumentPaginationDto = DriverDocumentPaginationDto;
DriverDocumentPaginationDto.schema = exports.driverDocumentPaginationSchema;
//# sourceMappingURL=driver-documents.schema.js.map