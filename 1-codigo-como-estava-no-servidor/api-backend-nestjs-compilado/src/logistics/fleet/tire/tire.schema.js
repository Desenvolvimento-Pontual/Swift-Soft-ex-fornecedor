"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FleetTirePaginationDto = exports.UpdateFleetTireDto = exports.CreateFleetTireDto = exports.fleetTirePaginationSchema = exports.updateFleetTireSchema = exports.createFleetTireSchema = void 0;
const zod_1 = require("zod");
const fleet_tire_entity_1 = require("./entities/fleet-tire.entity");
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v.trim() : String(v);
}, zod_1.z.string().nullable().optional());
const nullableTruckId = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v : String(v);
}, zod_1.z.string().uuid().nullable());
const updateTruckId = zod_1.z.preprocess((v) => {
    if (v === '' || v === null)
        return null;
    if (v === undefined)
        return undefined;
    return v;
}, zod_1.z.union([zod_1.z.string().uuid(), zod_1.z.null()]).optional());
const statusRequiresReason = [
    fleet_tire_entity_1.FleetTireStatus.MAINTENANCE,
    fleet_tire_entity_1.FleetTireStatus.INACTIVE,
    fleet_tire_entity_1.FleetTireStatus.DAMAGED,
    fleet_tire_entity_1.FleetTireStatus.DISCARDED,
];
exports.createFleetTireSchema = zod_1.z
    .object({
    truckId: nullableTruckId,
    axleNumber: zod_1.z.coerce
        .number()
        .int()
        .min(1, { message: 'validation.axle_number.min' }),
    side: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireSide),
    assemblyType: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireAssemblyType),
    dualPosition: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireDualPosition).nullable().optional(),
    brand: nullableString,
    model: nullableString,
    size: nullableString,
    serialNumber: nullableString,
    code: nullableString,
    status: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireStatus),
    statusReason: nullableString,
    description: nullableString,
})
    .superRefine((data, ctx) => {
    if (data.assemblyType === fleet_tire_entity_1.FleetTireAssemblyType.SINGLE &&
        data.dualPosition !== null &&
        data.dualPosition !== undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['dualPosition'],
            message: 'validation.dual_position.single_must_be_null',
        });
    }
    if (data.assemblyType === fleet_tire_entity_1.FleetTireAssemblyType.DUAL &&
        !data.dualPosition) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['dualPosition'],
            message: 'validation.dual_position.required_for_dual',
        });
    }
    if (statusRequiresReason.includes(data.status) && !data.statusReason) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['statusReason'],
            message: 'validation.status_reason.required_for_status',
        });
    }
});
exports.updateFleetTireSchema = zod_1.z
    .object({
    truckId: updateTruckId,
    axleNumber: zod_1.z.coerce
        .number()
        .int()
        .min(1, { message: 'validation.axle_number.min' })
        .optional(),
    side: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireSide).optional(),
    assemblyType: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireAssemblyType).optional(),
    dualPosition: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireDualPosition).nullable().optional(),
    brand: nullableString,
    model: nullableString,
    size: nullableString,
    serialNumber: nullableString,
    code: nullableString,
    status: zod_1.z.nativeEnum(fleet_tire_entity_1.FleetTireStatus).optional(),
    statusReason: nullableString,
    description: nullableString,
})
    .superRefine((data, ctx) => {
    if (data.assemblyType === fleet_tire_entity_1.FleetTireAssemblyType.SINGLE &&
        data.dualPosition !== undefined &&
        data.dualPosition !== null) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['dualPosition'],
            message: 'validation.dual_position.single_must_be_null',
        });
    }
    if (data.assemblyType === fleet_tire_entity_1.FleetTireAssemblyType.DUAL &&
        data.dualPosition === undefined) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ['dualPosition'],
            message: 'validation.dual_position.required_for_dual',
        });
    }
});
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.fleetTirePaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    truckId: zod_1.z.preprocess((v) => (v === undefined || v === null || v === '' ? undefined : String(v)), zod_1.z.string().uuid().optional()),
    sortBy: zod_1.z
        .enum(['axleNumber', 'status', 'createdAt', 'side', 'assemblyType'])
        .default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateFleetTireDto {
}
exports.CreateFleetTireDto = CreateFleetTireDto;
CreateFleetTireDto.schema = exports.createFleetTireSchema;
class UpdateFleetTireDto {
}
exports.UpdateFleetTireDto = UpdateFleetTireDto;
UpdateFleetTireDto.schema = exports.updateFleetTireSchema;
class FleetTirePaginationDto {
}
exports.FleetTirePaginationDto = FleetTirePaginationDto;
FleetTirePaginationDto.schema = exports.fleetTirePaginationSchema;
//# sourceMappingURL=tire.schema.js.map