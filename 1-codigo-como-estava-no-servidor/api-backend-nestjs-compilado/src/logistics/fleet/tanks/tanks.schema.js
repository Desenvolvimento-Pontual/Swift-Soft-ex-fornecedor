"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TankPaginationDto = exports.UpdateTankDto = exports.CreateTankDto = exports.tankPaginationSchema = exports.updateTankSchema = exports.createTankSchema = void 0;
const zod_1 = require("zod");
const fleet_tank_entity_1 = require("./entities/fleet-tank.entity");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v : String(v);
}, zod_1.z.string().nullable().optional());
const nullableTankStatus = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return v;
}, zod_1.z.nativeEnum(fleet_tank_entity_1.FleetTankStatus).nullable().optional());
const liters = zod_1.z.coerce.number().positive({
    message: 'validation.capacity.positive',
});
const nullableTruckId = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v : String(v);
}, zod_1.z.string().uuid().nullable());
exports.createTankSchema = zod_1.z.object({
    truckId: nullableTruckId,
    name: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' })),
    identifier: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.identifier.required' })),
    capacityLiters: liters,
    description: nullableString,
    status: nullableTankStatus,
    statusReason: nullableString,
});
const updateTruckId = zod_1.z.preprocess((v) => {
    if (v === '' || v === null)
        return null;
    if (v === undefined)
        return undefined;
    return v;
}, zod_1.z.union([zod_1.z.string().uuid(), zod_1.z.null()]).optional());
exports.updateTankSchema = zod_1.z.object({
    truckId: updateTruckId,
    name: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' }))
        .optional(),
    identifier: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.identifier.required' }))
        .optional(),
    capacityLiters: liters.optional(),
    description: nullableString,
    status: nullableTankStatus,
    statusReason: nullableString,
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.tankPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    truckId: zod_1.z.preprocess((v) => (v === undefined || v === null || v === '' ? undefined : String(v)), zod_1.z.string().uuid().optional()),
    sortBy: zod_1.z
        .enum(['name', 'identifier', 'createdAt', 'status'])
        .default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateTankDto {
}
exports.CreateTankDto = CreateTankDto;
CreateTankDto.schema = exports.createTankSchema;
class UpdateTankDto {
}
exports.UpdateTankDto = UpdateTankDto;
UpdateTankDto.schema = exports.updateTankSchema;
class TankPaginationDto {
}
exports.TankPaginationDto = TankPaginationDto;
TankPaginationDto.schema = exports.tankPaginationSchema;
//# sourceMappingURL=tanks.schema.js.map