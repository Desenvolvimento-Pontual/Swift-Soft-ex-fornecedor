"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CarrierPaginationDto = exports.UpdateCarrierDto = exports.CreateCarrierDto = exports.carrierPaginationSchema = exports.updateCarrierSchema = exports.createCarrierSchema = void 0;
const zod_1 = require("zod");
const fleet_carrier_entity_1 = require("./entities/fleet-carrier.entity");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v.trim() : String(v);
}, zod_1.z.string().nullable().optional());
const nullableDate = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return v;
}, zod_1.z.string().date().nullable().optional());
const contactInfoSchema = zod_1.z
    .record(zod_1.z.string(), zod_1.z.unknown())
    .nullable()
    .optional();
exports.createCarrierSchema = zod_1.z.object({
    razaoSocial: zod_1.z.string().trim().min(1),
    cnpj: zod_1.z.string().trim().min(14).max(18),
    rntrc: zod_1.z.string().trim().min(8).max(20),
    status: zod_1.z.nativeEnum(fleet_carrier_entity_1.FleetCarrierStatus).default(fleet_carrier_entity_1.FleetCarrierStatus.ACTIVE),
    contractStartDate: nullableDate,
    contractEndDate: nullableDate,
    contactInfo: contactInfoSchema,
    description: nullableString,
});
exports.updateCarrierSchema = zod_1.z.object({
    razaoSocial: zod_1.z.string().trim().min(1).optional(),
    cnpj: zod_1.z.string().trim().min(14).max(18).optional(),
    rntrc: zod_1.z.string().trim().min(8).max(20).optional(),
    status: zod_1.z.nativeEnum(fleet_carrier_entity_1.FleetCarrierStatus).optional(),
    contractStartDate: nullableDate,
    contractEndDate: nullableDate,
    contactInfo: contactInfoSchema,
    description: nullableString,
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.carrierPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    razaoSocial: zod_1.z.string().optional(),
    cnpj: zod_1.z.string().optional(),
    rntrc: zod_1.z.string().optional(),
    status: zod_1.z.nativeEnum(fleet_carrier_entity_1.FleetCarrierStatus).optional(),
    sortBy: zod_1.z.enum(['razaoSocial', 'createdAt', 'status']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateCarrierDto {
}
exports.CreateCarrierDto = CreateCarrierDto;
CreateCarrierDto.schema = exports.createCarrierSchema;
class UpdateCarrierDto {
}
exports.UpdateCarrierDto = UpdateCarrierDto;
UpdateCarrierDto.schema = exports.updateCarrierSchema;
class CarrierPaginationDto {
}
exports.CarrierPaginationDto = CarrierPaginationDto;
CarrierPaginationDto.schema = exports.carrierPaginationSchema;
//# sourceMappingURL=carriers.schema.js.map