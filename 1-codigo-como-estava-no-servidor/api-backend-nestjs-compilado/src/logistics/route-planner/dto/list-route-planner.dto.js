"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ListRoutePlannerDto = exports.listRoutePlannerSchema = void 0;
const zod_1 = require("zod");
const logistic_delivery_entity_1 = require("../entities/logistic-delivery.entity");
const listRoutePlannerStatusSchema = zod_1.z.preprocess((value) => {
    if (typeof value === 'undefined' || value === null) {
        return undefined;
    }
    if (Array.isArray(value)) {
        return value
            .flatMap((item) => String(item).split(','))
            .map((item) => item.trim())
            .filter(Boolean);
    }
    if (typeof value === 'string') {
        return value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
    }
    return value;
}, zod_1.z.array(zod_1.z.nativeEnum(logistic_delivery_entity_1.LogisticDeliveryStatus)).min(1).optional());
exports.listRoutePlannerSchema = zod_1.z.object({
    page: zod_1.z.coerce.number().int().positive().optional(),
    limit: zod_1.z.coerce.number().int().positive().optional(),
    scheduledAt: zod_1.z.string().optional(),
    status: listRoutePlannerStatusSchema,
    driverId: zod_1.z.string().uuid().optional(),
    truckId: zod_1.z.string().uuid().optional(),
});
class ListRoutePlannerDto {
}
exports.ListRoutePlannerDto = ListRoutePlannerDto;
ListRoutePlannerDto.schema = exports.listRoutePlannerSchema;
//# sourceMappingURL=list-route-planner.dto.js.map