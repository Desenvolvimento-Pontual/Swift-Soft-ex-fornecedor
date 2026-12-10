"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateRoutePlannerOrdersDto = exports.createRoutePlannerOrdersSchema = void 0;
const zod_1 = require("zod");
const startOfDay = (input) => {
    const dt = input instanceof Date ? new Date(input) : new Date(String(input));
    if (Number.isNaN(dt.getTime()))
        return dt;
    dt.setHours(0, 0, 0, 0);
    return dt;
};
exports.createRoutePlannerOrdersSchema = zod_1.z
    .object({
    deliveryId: zod_1.z.string().uuid().optional(),
    driverId: zod_1.z.string().uuid().optional(),
    truckId: zod_1.z.string().uuid().optional(),
    scheduledAt: zod_1.z.coerce.date().transform((d) => startOfDay(d)),
    orders: zod_1.z
        .array(zod_1.z.object({
        orderId: zod_1.z.string().uuid(),
        orderPosition: zod_1.z.number().int().positive(),
    }))
        .min(1),
})
    .superRefine((data, ctx) => {
    if (!data.deliveryId && (!data.driverId || !data.truckId)) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            message: 'Quando deliveryId não for informado, driverId e truckId são obrigatórios.',
        });
    }
});
class CreateRoutePlannerOrdersDto {
}
exports.CreateRoutePlannerOrdersDto = CreateRoutePlannerOrdersDto;
CreateRoutePlannerOrdersDto.schema = exports.createRoutePlannerOrdersSchema;
//# sourceMappingURL=create-route-planner-orders.dto.js.map