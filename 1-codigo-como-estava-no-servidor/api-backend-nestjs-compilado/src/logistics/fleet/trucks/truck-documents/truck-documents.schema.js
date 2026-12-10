"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TruckDocumentPaginationDto = exports.UpdateTruckDocumentDto = exports.CreateTruckDocumentDto = exports.truckDocumentPaginationSchema = exports.updateTruckDocumentSchema = exports.createTruckDocumentSchema = void 0;
const zod_1 = require("zod");
const fleet_truck_documents_entity_1 = require("./entities/fleet-truck-documents.entity");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v.trim() : String(v);
}, zod_1.z.string().nullable().optional());
const optionalDate = zod_1.z
    .preprocess((v) => (v === '' || v === undefined || v === null ? undefined : String(v)), zod_1.z
    .string()
    .refine((date) => !Number.isNaN(Date.parse(date)), {
    message: 'validation.invalid_date',
})
    .optional())
    .optional();
const statusRequiresReason = [
    fleet_truck_documents_entity_1.TruckDocumentStatus.PENDING_REVIEW,
    fleet_truck_documents_entity_1.TruckDocumentStatus.INVALID,
];
exports.createTruckDocumentSchema = zod_1.z
    .object({
    truckId: zod_1.z.string().uuid(),
    documentNumber: nullableString,
    issueDate: optionalDate,
    expirationDate: optionalDate,
    fileUrl: zod_1.z
        .preprocess((v) => v === undefined || v === null || v === ''
        ? undefined
        : typeof v === 'string'
            ? v.trim()
            : v, zod_1.z.string().min(1, { message: 'validation.file_url.required' }))
        .optional(),
    status: zod_1.z.nativeEnum(fleet_truck_documents_entity_1.TruckDocumentStatus),
    statusReason: nullableString,
    description: nullableString,
})
    .superRefine((data, ctx) => {
    if (statusRequiresReason.includes(data.status) && !data.statusReason) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['statusReason'],
            message: 'validation.status_reason.required_for_status',
        });
    }
});
exports.updateTruckDocumentSchema = zod_1.z
    .object({
    truckId: zod_1.z.string().uuid().optional(),
    documentNumber: nullableString,
    issueDate: optionalDate,
    expirationDate: optionalDate,
    fileUrl: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.file_url.required' }))
        .optional(),
    status: zod_1.z.nativeEnum(fleet_truck_documents_entity_1.TruckDocumentStatus).optional(),
    statusReason: nullableString,
    description: nullableString,
})
    .superRefine((data, ctx) => {
    if (data.status &&
        statusRequiresReason.includes(data.status) &&
        !data.statusReason) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['statusReason'],
            message: 'validation.status_reason.required_for_status',
        });
    }
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.truckDocumentPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    truckId: zod_1.z.preprocess((v) => (v === undefined || v === null || v === '' ? undefined : String(v)), zod_1.z.string().uuid().optional()),
    status: zod_1.z.nativeEnum(fleet_truck_documents_entity_1.TruckDocumentStatus).optional(),
    sortBy: zod_1.z
        .enum(['createdAt', 'status', 'expirationDate'])
        .default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateTruckDocumentDto {
}
exports.CreateTruckDocumentDto = CreateTruckDocumentDto;
CreateTruckDocumentDto.schema = exports.createTruckDocumentSchema;
class UpdateTruckDocumentDto {
}
exports.UpdateTruckDocumentDto = UpdateTruckDocumentDto;
UpdateTruckDocumentDto.schema = exports.updateTruckDocumentSchema;
class TruckDocumentPaginationDto {
}
exports.TruckDocumentPaginationDto = TruckDocumentPaginationDto;
TruckDocumentPaginationDto.schema = exports.truckDocumentPaginationSchema;
//# sourceMappingURL=truck-documents.schema.js.map