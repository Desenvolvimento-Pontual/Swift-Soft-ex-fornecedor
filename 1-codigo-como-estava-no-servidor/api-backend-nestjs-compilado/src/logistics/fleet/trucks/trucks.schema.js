"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TruckPaginationDto = exports.UpdateTruckDto = exports.CreateTruckDto = exports.truckPaginationSchema = exports.updateTruckSchema = exports.createTruckSchema = void 0;
const zod_1 = require("zod");
const fleet_truck_entity_1 = require("./entities/fleet_truck.entity");
const normalizeTruckInput = (v) => {
    if (!v || typeof v !== 'object' || Array.isArray(v))
        return v;
    const raw = v;
    const nestedCandidates = ['data', 'payload', 'truck', 'caminhao', 'form'];
    const merged = { ...raw };
    for (const key of nestedCandidates) {
        const value = raw[key];
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            Object.assign(merged, value);
        }
    }
    const src = merged;
    return {
        ...src,
        nome: src.nome ??
            src.name ??
            src.truckName ??
            src.nomeCaminhao ??
            src.nome_caminhao ??
            src.modelo ??
            src.model ??
            src.veiculo ??
            src.vehicleName,
        placa: src.placa ?? src.plate ?? src.licensePlate ?? src.license_plate,
        descricao: src.descricao ?? src.description,
        status: src.status ?? src.estado,
        statusReason: src.statusReason ??
            src.status_reason ??
            src.motivo_status ??
            src.motivoStatus,
        driverUserId: src.driverUserId ??
            src.driver_user_id ??
            src.motoristaId ??
            src.motorista_id ??
            src.responsibleUserId,
        fleetId: src.fleetId ??
            src.fleet_id ??
            src.frotaId ??
            src.frota_id ??
            (src.fleet && typeof src.fleet === 'object' && !Array.isArray(src.fleet)
                ? src.fleet.id
                : undefined),
    };
};
const nullableString = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return typeof v === 'string' ? v : String(v);
}, zod_1.z.string().nullable().optional());
const nullableTruckStatus = zod_1.z.preprocess((v) => {
    if (v === '' || v === undefined || v === null)
        return null;
    return v;
}, zod_1.z.nativeEnum(fleet_truck_entity_1.FleetTruckStatus).nullable().optional());
exports.createTruckSchema = zod_1.z.preprocess(normalizeTruckInput, zod_1.z.object({
    nome: zod_1.z.preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' }).optional()),
    placa: nullableString,
    descricao: nullableString,
    status: nullableTruckStatus,
    statusReason: nullableString,
    driverUserId: zod_1.z.string().uuid().nullable().optional(),
    fleetId: zod_1.z.string().uuid().nullable().optional(),
}));
exports.updateTruckSchema = zod_1.z.preprocess(normalizeTruckInput, zod_1.z.object({
    nome: zod_1.z
        .preprocess((v) => (typeof v === 'string' ? v.trim() : v), zod_1.z.string().min(1, { message: 'validation.name.required' }))
        .optional(),
    placa: nullableString,
    descricao: nullableString,
    status: nullableTruckStatus,
    statusReason: nullableString,
    driverUserId: zod_1.z.string().uuid().nullable().optional(),
    fleetId: zod_1.z.string().uuid().nullable().optional(),
}));
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.truckPaginationSchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 100, 10),
    nome: zod_1.z.preprocess((v) => (v === undefined || v === null ? undefined : String(v)), zod_1.z.string().optional()),
    name: zod_1.z.preprocess((v) => (v === undefined || v === null ? undefined : String(v)), zod_1.z.string().optional()),
    sortBy: zod_1.z.enum(['name', 'createdAt', 'status']).default('createdAt'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class CreateTruckDto {
}
exports.CreateTruckDto = CreateTruckDto;
CreateTruckDto.schema = exports.createTruckSchema;
class UpdateTruckDto {
}
exports.UpdateTruckDto = UpdateTruckDto;
UpdateTruckDto.schema = exports.updateTruckSchema;
class TruckPaginationDto {
}
exports.TruckPaginationDto = TruckPaginationDto;
TruckPaginationDto.schema = exports.truckPaginationSchema;
//# sourceMappingURL=trucks.schema.js.map