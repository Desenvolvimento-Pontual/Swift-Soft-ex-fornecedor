"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FleetOverviewQueryDto = exports.fleetOverviewQuerySchema = void 0;
const zod_1 = require("zod");
const paginationNum = (min, max, def) => zod_1.z.preprocess((v) => {
    if (v === '' || v === null || v === undefined)
        return undefined;
    const n = Number(v);
    return Number.isNaN(n) || n < min || n > max ? undefined : n;
}, zod_1.z.number().min(min).max(max).default(def));
exports.fleetOverviewQuerySchema = zod_1.z.object({
    page: paginationNum(1, 9999, 1),
    limit: paginationNum(1, 200, 50),
    search: zod_1.z.preprocess((v) => (v === undefined || v === null || v === '' ? undefined : String(v)), zod_1.z.string().optional()),
    itemType: zod_1.z
        .enum([
        'carrier',
        'fleet',
        'truck',
        'truck_document',
        'driver_document',
        'tank',
        'compartment',
        'tire',
        'driver',
    ])
        .optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('desc'),
});
class FleetOverviewQueryDto {
}
exports.FleetOverviewQueryDto = FleetOverviewQueryDto;
FleetOverviewQueryDto.schema = exports.fleetOverviewQuerySchema;
//# sourceMappingURL=overview.schema.js.map