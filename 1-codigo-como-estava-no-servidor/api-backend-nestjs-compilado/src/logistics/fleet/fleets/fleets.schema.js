"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FleetPaginationDto = exports.UpdateFleetDto = exports.CreateFleetDto = exports.fleetPaginationSchema = exports.updateFleetSchema = exports.createFleetSchema = void 0;
const zod_1 = require("zod");
const fleet_entity_1 = require("./entities/fleet.entity");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v.trim() : String(v);
}, zod_1.z.string().nullable().optional());
const nullableUuid = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return v;
}, zod_1.z.string().uuid().nullable().optional());
exports.createFleetSchema = zod_1.z
    .object({
    name: zod_1.z.string().trim().min(1),
    type: zod_1.z.nativeEnum(fleet_entity_1.FleetType),
    carrierId: nullableUuid,
    status: zod_1.z.nativeEnum(fleet_entity_1.FleetStatus).default(fleet_entity_1.FleetStatus.DRAFT),
    description: nullableString,
})
    .superRefine((value, ctx) => {
    if (value.type === fleet_entity_1.FleetType.OWN && value.carrierId) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: 'Frota propria nao pode ter carrierId.',
            path: ['carrierId'],
        });
    }
    if (value.type === fleet_entity_1.FleetType.THIRD_PARTY && !value.carrierId) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: 'Frota de terceiros exige carrierId.',
            path: ['carrierId'],
        });
    }
});
exports.updateFleetSchema = zod_1.z
    .object({
    name: zod_1.z.string().trim().min(1).optional(),
    type: zod_1.z.nativeEnum(fleet_entity_1.FleetType).optional(),
    carrierId: nullableUuid,
    status: zod_1.z.nativeEnum(fleet_entity_1.FleetStatus).optional(),
    description: nullableString,
})
    .superRefine((value, ctx) => {
    if (value.type === fleet_entity_1.FleetType.OWN && value.carrierId) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: 'Frota propria nao pode ter carrierId.',
            path: ['carrierId'],
        });
    }
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.fleetPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    name: zod_1.z.string().optional(),
    type: zod_1.z.nativeEnum(fleet_entity_1.FleetType).optional(),
    status: zod_1.z.nativeEnum(fleet_entity_1.FleetStatus).optional(),
    carrierId: zod_1.z.string().uuid().optional(),
    sortBy: zod_1.z.enum(['name', 'createdAt', 'status', 'type']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateFleetDto {
}
exports.CreateFleetDto = CreateFleetDto;
CreateFleetDto.schema = exports.createFleetSchema;
class UpdateFleetDto {
}
exports.UpdateFleetDto = UpdateFleetDto;
UpdateFleetDto.schema = exports.updateFleetSchema;
class FleetPaginationDto {
}
exports.FleetPaginationDto = FleetPaginationDto;
FleetPaginationDto.schema = exports.fleetPaginationSchema;
//# sourceMappingURL=fleets.schema.js.map